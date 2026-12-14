(function () {
	var isSyncing = false;
	var rafId = null;
	var resizeTimer = null;

	var headerEl = null;
	var sec02El = null;
	var sec05El = null;
	var sec06El = null;
	var fullpageEl = null;

	function cacheDom() {
		if (!headerEl) headerEl = document.querySelector('header.header');
		if (!sec02El) sec02El = document.querySelector('.section_02');
		if (!sec05El) sec05El = document.querySelector('.section_05');
		if (!sec06El) sec06El = document.querySelector('.section_06');
		if (!fullpageEl) fullpageEl = document.getElementById('fullpage');
	}

	function isMobile() {
		return (window.innerWidth || document.documentElement.clientWidth) <= 991;
	}

	function playMobileSec02() {
		cacheDom();
		if (!isMobile() || !sec02El || sec02El.classList.contains('m_sec02_play')) return;
		sec02El.classList.add('m_sec02_play');
	}

	function resetMobileSec02() {
		cacheDom();
		if (!sec02El || !sec02El.classList.contains('m_sec02_play')) return;
		sec02El.classList.remove('m_sec02_play');
	}

	function playMobileSec06() {
		cacheDom();
		if (!isMobile() || !sec06El || sec06El.classList.contains('m_sec06_play')) return;
		sec06El.classList.add('m_sec06_play');
	}

	function resetMobileSec06() {
		cacheDom();
		if (!sec06El || !sec06El.classList.contains('m_sec06_play')) return;
		sec06El.classList.remove('m_sec06_play');
	}

	function syncMobileHeaderTone() {
		cacheDom();
		if (!headerEl) return;

		if (!isMobile()) {
			headerEl.classList.remove('m-header-light', 'm-header-dark');
			return;
		}

		var subHero = document.querySelector('.m_sub_hero');
		if (subHero) {
			var isDarkSubBody = !!document.querySelector('.m_loc_container');
			var isLightBody = !isDarkSubBody && subHero.getBoundingClientRect().bottom <= 70;
			headerEl.classList.toggle('m-header-light', isLightBody);
			headerEl.classList.toggle('m-header-dark', !isLightBody);
			return;
		}

		var sections = fullpageEl ? fullpageEl.querySelectorAll('.section') : document.querySelectorAll('#fullpage .section');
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
		headerEl.classList.toggle('m-header-light', isLightTone);
		headerEl.classList.toggle('m-header-dark', !isLightTone);
	}

	function checkSectionsInView() {
		if (isSyncing) return;
		isSyncing = true;

		try {
			cacheDom();
			syncMobileHeaderTone();

			if (!isMobile()) {
				resetMobileSec02();
				resetMobileSec06();
				return;
			}

			var vh = window.innerHeight || document.documentElement.clientHeight;

			if (sec02El && !sec02El.classList.contains('m_sec02_play')) {
				var rect02 = sec02El.getBoundingClientRect();
				if (sec02El.classList.contains('active') || (rect02.top < vh * 0.78 && rect02.bottom > vh * 0.15)) {
					sec02El.classList.add('m_sec02_play');
				}
			}

			if (sec06El && !sec06El.classList.contains('m_sec06_play')) {
				var rect06 = sec06El.getBoundingClientRect();
				if (sec06El.classList.contains('active') || (rect06.top < vh * 0.85 && rect06.bottom > vh * 0.1)) {
					sec06El.classList.add('m_sec06_play');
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
		cacheDom();
		scheduleMobileHeaderSync();

		if (typeof MutationObserver === 'function' && fullpageEl) {
			var observer = new MutationObserver(function (mutations) {
				if (isSyncing || !isMobile()) return;
				for (var i = 0; i < mutations.length; i++) {
					var target = mutations[i].target;
					if (target && target.classList && target.classList.contains('section')) {
						scheduleMobileHeaderSync();
						break;
					}
				}
			});
			observer.observe(fullpageEl, {
				attributes: true,
				subtree: true,
				attributeFilter: ['class']
			});
		}
	});

	window.addEventListener('scroll', scheduleMobileHeaderSync, { passive: true });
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
	var $track =$('.m_sec05_track');
	if (!$track.length) return;

	var totalSlides = 6;
	var currentIdx = 0;
	var autoTimer = null;
	var resizeTimer = null;
	var touchStartX = 0;
	var isSec05Visible = false;

	var $slides =$('.m_s5_slide');
	var $num =$('.m_num');
	var $progressBar =$('.m_sec05_progress_bar');
	var trackEl = $track[0];
	var progressEl = $progressBar[0];
	var numEl = $num[0];
	var sec05El = document.querySelector('.section_05');

	function isMobile() {
		return (window.innerWidth || document.documentElement.clientWidth) <= 991;
	}

	function pad2(n) {
		return n < 10 ? '0' + n : '' + n;
	}

	function renderSlide(idx) {
		currentIdx = ((idx % totalSlides) + totalSlides) % totalSlides;
		var movePct = -(currentIdx * (100 / totalSlides));
		if (trackEl) {
			trackEl.style.transform = 'translate3d(' + movePct + '%, 0, 0)';
		}

		if (numEl) {
			numEl.textContent = pad2(currentIdx + 1);
		}

		if (progressEl) {
			progressEl.style.width = (((currentIdx + 1) / totalSlides) * 100).toFixed(4) + '%';
		}

		for (var i = 0; i < $slides.length; i++) {
			if (i === currentIdx) {
				$slides[i].classList.add('is-active');
			} else {
				$slides[i].classList.remove('is-active');
			}
		}
	}

	function stopLoop() {
		if (autoTimer) {
			clearInterval(autoTimer);
			autoTimer = null;
		}
	}

	function startLoop() {
		stopLoop();
		if (!isMobile() || !isSec05Visible) return;
		autoTimer = setInterval(function () {
			renderSlide(currentIdx + 1);
		}, 3000);
	}

	function updateSec05Visibility() {
		if (!sec05El || !isMobile()) {
			isSec05Visible = false;
			stopLoop();
			return;
		}
		if (sec05El.classList.contains('active')) {
			isSec05Visible = true;
			startLoop();
			return;
		}
		var rect = sec05El.getBoundingClientRect();
		var vh = window.innerHeight || document.documentElement.clientHeight;
		var inView = rect.top < vh * 0.85 && rect.bottom > vh * 0.15;
		isSec05Visible = inView;
		if (inView) {
			startLoop();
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
					renderSlide(diff > 0 ? currentIdx + 1 : currentIdx - 1);
				}
			}
			if (isSec05Visible) {
				startLoop();
			}
		});

	if (typeof window.IntersectionObserver === 'function' && sec05El) {
		var sec05Observer = new IntersectionObserver(function (entries) {
			if (!isMobile()) {
				isSec05Visible = false;
				stopLoop();
				return;
			}
			var visible = false;
			for (var i = 0; i < entries.length; i++) {
				if (entries[i].isIntersecting) {
					visible = true;
					break;
				}
			}
			isSec05Visible = visible;
			if (visible) {
				startLoop();
			} else {
				stopLoop();
			}
		}, { threshold: 0.15 });
		sec05Observer.observe(sec05El);
	} else {
		$(window).off('scroll.m5').on('scroll.m5', updateSec05Visibility);
	}

	$(window).off('resize.m5').on('resize.m5', function () {
		clearTimeout(resizeTimer);
		resizeTimer = setTimeout(function () {
			renderSlide(currentIdx);
			updateSec05Visibility();
		}, 120);
	});

	// 초기 진입 시 1번 슬라이드만 표시하고, 섹션 5에 들어올 때 자동 슬라이드 시작
	renderSlide(0);
	updateSec05Visibility();
});