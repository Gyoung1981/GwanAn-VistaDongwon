(function () {
	var isSyncing = false;
	var rafId = null;
	var resizeTimer = null;

	function isMobile() {
		return window.innerWidth <= 991;
	}

	function playMobileSec02() {
		if (!isMobile()) return;
		var sec02 = document.querySelector('.section_02');
		if (!sec02 || sec02.classList.contains('m_sec02_play')) return;
		sec02.classList.add('m_sec02_play');
	}

	function resetMobileSec02() {
		var sec02 = document.querySelector('.section_02');
		if (!sec02 || !sec02.classList.contains('m_sec02_play')) return;
		sec02.classList.remove('m_sec02_play');
	}

	function playMobileSec06() {
		if (!isMobile()) return;
		var sec06 = document.querySelector('.section_06');
		if (!sec06 || sec06.classList.contains('m_sec06_play')) return;
		sec06.classList.add('m_sec06_play');
	}

	function resetMobileSec06() {
		var sec06 = document.querySelector('.section_06');
		if (!sec06 || !sec06.classList.contains('m_sec06_play')) return;
		sec06.classList.remove('m_sec06_play');
	}

	function syncMobileHeaderTone() {
		var header = document.querySelector('header.header');
		if (!header) return;

		if (!isMobile()) {
			header.classList.remove('m-header-light', 'm-header-dark');
			return;
		}

		var subHero = document.querySelector('.m_sub_hero');
		if (subHero) {
			var isDarkSubBody = !!document.querySelector('.m_loc_container');
			var isLightBody = !isDarkSubBody && subHero.getBoundingClientRect().bottom <= 70;
			header.classList.toggle('m-header-light', isLightBody);
			header.classList.toggle('m-header-dark', !isLightBody);
			return;
		}

		var sections = document.querySelectorAll('#fullpage .section');
		if (!sections.length) return;

		var current = sections[0];
		for (var i = 0; i < sections.length; i++) {
			var rect = sections[i].getBoundingClientRect();
			if (rect.top <= 100 && rect.bottom > 40) {
				current = sections[i];
				break;
			}
			if (rect.top <= 100) {
				current = sections[i];
			}
		}

		var isLightTone = current.classList.contains('section_02');
		header.classList.toggle('m-header-light', isLightTone);
		header.classList.toggle('m-header-dark', !isLightTone);
	}

	function checkSectionsInView() {
		if (isSyncing) return;
		isSyncing = true;

		try {
			syncMobileHeaderTone();
			if (!isMobile()) {
				resetMobileSec02();
				resetMobileSec06();
				return;
			}
			var vh = window.innerHeight || document.documentElement.clientHeight;

			var sec02 = document.querySelector('.section_02');
			if (sec02 && !sec02.classList.contains('m_sec02_play')) {
				var rect02 = sec02.getBoundingClientRect();
				if (sec02.classList.contains('active') || (rect02.top < vh * 0.78 && rect02.bottom > vh * 0.15)) {
					sec02.classList.add('m_sec02_play');
				}
			}

			var sec06 = document.querySelector('.section_06');
			if (sec06 && !sec06.classList.contains('m_sec06_play')) {
				var rect06 = sec06.getBoundingClientRect();
				if (sec06.classList.contains('active') || (rect06.top < vh * 0.85 && rect06.bottom > vh * 0.1)) {
					sec06.classList.add('m_sec06_play');
				}
			}
		} finally {
			isSyncing = false;
		}
	}

	function scheduleMobileHeaderSync() {
		if (rafId) return;
		rafId = requestAnimationFrame(function () {
			rafId = null;
			checkSectionsInView();
		});
	}

	document.addEventListener('DOMContentLoaded', function () {
		scheduleMobileHeaderSync();

		if (typeof MutationObserver === 'function') {
			var observer = new MutationObserver(function (mutations) {
				if (isSyncing || !isMobile()) return;
				for (var i = 0; i < mutations.length; i++) {
					var target = mutations[i].target;
					if (target && target.classList && (
						target.classList.contains('section') ||
						target === document.body
					)) {
						scheduleMobileHeaderSync();
						break;
					}
				}
			});
			observer.observe(document.body, {
				attributes: true,
				attributeFilter: ['class']
			});
			var fullpageEl = document.getElementById('fullpage');
			if (fullpageEl) {
				observer.observe(fullpageEl, {
					attributes: true,
					subtree: true,
					attributeFilter: ['class']
				});
			}
		}
	});

	window.addEventListener('scroll', scheduleMobileHeaderSync, { passive: true });
	window.addEventListener('touchend', scheduleMobileHeaderSync, { passive: true });
	window.addEventListener('resize', function () {
		clearTimeout(resizeTimer);
		resizeTimer = setTimeout(scheduleMobileHeaderSync, 120);
	}, { passive: true });

	window.mSection02Motion = {
		play: playMobileSec02,
		reset: resetMobileSec02,
		check: checkSectionsInView
	};

	window.mSection06Motion = {
		play: playMobileSec06,
		reset: resetMobileSec06,
		check: checkSectionsInView
	};
})();

$(function () {
	var totalSlides = 6;
	var currentIdx = 0;
	var autoTimer = null;
	var touchStartX = 0;
	var resizeTimer = null;
	var isWrapping = false;
	var sec05El = document.querySelector('.section_05');
	var mSec05Wrap = document.querySelector('.m_sec05_wrap');
	var $track = $('.m_sec05_track');
	var $num = $('.m_num');
	var $progressBar = $('.m_sec05_progress_bar');

	if (!$track.length || !sec05El) return;

	var $origSlides = $track.find('.m_s5_slide');
	if ($origSlides.length < totalSlides) return;

	// 6번 -> 1번 전환 시 오른쪽으로 자연스럽게 이어지도록 첫 슬라이드 복제본 추가
	var $cloneFirst = null;
	if (!$track.find('.m_s5_slide_clone').length) {
		$cloneFirst = $origSlides.eq(0).clone().addClass('m_s5_slide_clone is-clone');
		$track.append($cloneFirst);
	}
	var $allSlides = $track.find('.m_s5_slide');
	var slotCount = $allSlides.length; // 7슬롯 (0~5 원본, 6 복제본)
	var stepPct = 100 / slotCount;
	var trackEl = $track[0];

	function applyTrackLayout() {
		if (!trackEl) return;
		trackEl.style.width = (slotCount * 100) + '%';
		for (var i = 0; i < $allSlides.length; i++) {
			$allSlides[i].style.flex = '0 0 ' + stepPct + '%';
			$allSlides[i].style.width = stepPct + '%';
			$allSlides[i].style.maxWidth = stepPct + '%';
		}
	}

	function setTrackTransform(slotIndex, withTransition) {
		if (!trackEl) return;
		trackEl.style.transition = withTransition ? 'transform 0.45s ease' : 'none';
		trackEl.style.transform = 'translate3d(' + (-(slotIndex * stepPct)) + '%, 0, 0)';
	}

	function syncPagerAndActive(logicalIdx) {
		var displayIdx = ((logicalIdx % totalSlides) + totalSlides) % totalSlides;
		if ($num.length) {
			$num.text(pad2(displayIdx + 1));
		}
		if ($progressBar.length) {
			var fillPct = (((displayIdx + 1) / totalSlides) * 100).toFixed(4) + '%';
			$progressBar.css('width', fillPct);
		}
		for (var i = 0; i < $allSlides.length; i++) {
			if (i === displayIdx) {
				$allSlides[i].classList.add('is-active');
			} else {
				$allSlides[i].classList.remove('is-active');
			}
		}
	}

	function isMobile() {
		return (window.innerWidth || document.documentElement.clientWidth) <= 991;
	}

	function pad2(n) {
		return n < 10 ? '0' + n : '' + n;
	}

	function isSec05InViewport() {
		if (!isMobile()) return false;
		var targetEl = (mSec05Wrap && mSec05Wrap.offsetHeight > 0) ? mSec05Wrap : sec05El;
		var rect = targetEl.getBoundingClientRect();
		var vh = window.innerHeight || document.documentElement.clientHeight;
		return rect.top < vh && rect.bottom > 0;
	}

	function renderSlide(idx, immediate) {
		if (isWrapping && !immediate) return;

		// 6번(인덱스 5)에서 다음(6)으로 넘어갈 때 오른쪽으로 1칸 이어진 뒤 0번으로 부드럽게 리셋
		if (idx >= totalSlides && !immediate) {
			isWrapping = true;
			currentIdx = 0;
			syncPagerAndActive(0);
			setTrackTransform(totalSlides, true);

			setTimeout(function () {
				setTrackTransform(0, false);
				if (trackEl) {
					void trackEl.offsetWidth;
					trackEl.style.transition = 'transform 0.45s ease';
				}
				isWrapping = false;
			}, 470);
			return;
		}

		if (idx < 0 && !immediate) {
			currentIdx = totalSlides - 1;
			syncPagerAndActive(currentIdx);
			setTrackTransform(currentIdx, true);
			return;
		}

		currentIdx = ((idx % totalSlides) + totalSlides) % totalSlides;
		syncPagerAndActive(currentIdx);
		setTrackTransform(currentIdx, !immediate);
	}

	function stopLoop() {
		if (autoTimer) {
			clearInterval(autoTimer);
			autoTimer = null;
		}
	}

	function startLoop() {
		stopLoop();
		if (!isSec05InViewport()) return;
		autoTimer = setInterval(function () {
			if (!isSec05InViewport()) {
				stopLoop();
				return;
			}
			if (currentIdx === totalSlides - 1) {
				renderSlide(totalSlides, false);
			} else {
				renderSlide(currentIdx + 1, false);
			}
		}, 2000);
	}

	function syncSec05Loop() {
		if (isSec05InViewport()) {
			if (!autoTimer) {
				startLoop();
			}
		} else {
			stopLoop();
		}
	}

	$('.m_sec05_slider_box')
		.off('touchstart.m5 touchend.m5')
		.on('touchstart.m5', function (e) {
			if (!isMobile()) return;
			stopLoop();
			var touches = e.originalEvent && e.originalEvent.touches;
			if (touches && touches.length) {
				touchStartX = touches[0].clientX;
			}
		})
		.on('touchend.m5', function (e) {
			if (!isMobile()) return;
			var changed = e.originalEvent && e.originalEvent.changedTouches;
			if (changed && changed.length) {
				var diff = touchStartX - changed[0].clientX;
				if (Math.abs(diff) > 35) {
					if (diff > 0) {
						if (currentIdx === totalSlides - 1) {
							renderSlide(totalSlides, false);
						} else {
							renderSlide(currentIdx + 1, false);
						}
					} else {
						renderSlide(currentIdx - 1, false);
					}
				}
			}
			syncSec05Loop();
		});

	window.addEventListener('scroll', syncSec05Loop, { passive: true });
	document.addEventListener('scroll', syncSec05Loop, { passive: true, capture: true });
	window.addEventListener('touchend', syncSec05Loop, { passive: true });
	window.addEventListener('touchmove', syncSec05Loop, { passive: true });

	$(window).off('resize.m5').on('resize.m5', function () {
		clearTimeout(resizeTimer);
		resizeTimer = setTimeout(function () {
			applyTrackLayout();
			renderSlide(currentIdx, true);
			syncSec05Loop();
		}, 120);
	});

	applyTrackLayout();
	renderSlide(0, true);
	stopLoop();
	setTimeout(syncSec05Loop, 300);
});