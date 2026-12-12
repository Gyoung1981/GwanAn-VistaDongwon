(function () {
	function isMobile() {
		return window.innerWidth <= 991;
	}

	function playMobileSec02() {
		if (!isMobile()) return;
		var sec02 = document.querySelector('.section_02');
		if (!sec02) return;
		sec02.classList.add('m_sec02_play');
	}

	function resetMobileSec02() {
		var sec02 = document.querySelector('.section_02');
		if (!sec02) return;
		sec02.classList.remove('m_sec02_play');
	}

	function playMobileSec06() {
		if (!isMobile()) return;
		var sec06 = document.querySelector('.section_06');
		if (!sec06) return;
		sec06.classList.add('m_sec06_play');
	}

	function resetMobileSec06() {
		var sec06 = document.querySelector('.section_06');
		if (!sec06) return;
		sec06.classList.remove('m_sec06_play');
	}

	function syncMobileHeaderTone() {
		var header = document.querySelector('header.header');
		if (!header) return;

		// PC(992px 이상)는 모바일 헤더 클래스 제거 후 즉시 종료(PC 간섭 차단)
		if (!isMobile()) {
			header.classList.remove('m-header-light', 'm-header-dark');
			return;
		}

		// 서브페이지: 히어로가 헤더 위로 올라가 흰 본문이 보이면 light, 그 외 dark
		var subHero = document.querySelector('.m_sub_hero');
		if (subHero) {
			var isDarkSubBody = !!document.querySelector('.m_loc_container');
			var isLightBody = !isDarkSubBody && subHero.getBoundingClientRect().bottom <= 70;
			header.classList.toggle('m-header-light', isLightBody);
			header.classList.toggle('m-header-dark', !isLightBody);
			return;
		}

		// 메인 fullpage: 헤더 기준선(100px)에 걸친 현재 섹션 판별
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

		// 밝은 배경: section_02 -> m-header-light / 어두운 배경: 01, 03, 04, 05, 06, footer -> m-header-dark
		var isLightTone = current.classList.contains('section_02');
		header.classList.toggle('m-header-light', isLightTone);
		header.classList.toggle('m-header-dark', !isLightTone);
	}

	function scheduleMobileHeaderSync() {
		if (!isMobile()) {
			syncMobileHeaderTone();
			return;
		}
		checkSectionsInView();
		setTimeout(syncMobileHeaderSyncTone, 150);
		setTimeout(syncMobileHeaderSyncTone, 750);
	}

	function syncMobileHeaderSyncTone() {
		syncMobileHeaderTone();
	}

	function checkSectionsInView() {
		syncMobileHeaderTone();
		if (!isMobile()) {
			resetMobileSec02();
			resetMobileSec06();
			return;
		}
		var vh = window.innerHeight || document.documentElement.clientHeight;

		var sec02 = document.querySelector('.section_02');
		if (sec02) {
			var rect02 = sec02.getBoundingClientRect();
			if (rect02.top < vh * 0.78 && rect02.bottom > vh * 0.15) {
				sec02.classList.add('m_sec02_play');
			}
		}

		var sec06 = document.querySelector('.section_06');
		if (sec06) {
			var rect06 = sec06.getBoundingClientRect();
			if (sec06.classList.contains('active') || (rect06.top < vh * 0.85 && rect06.bottom > vh * 0.1)) {
				sec06.classList.add('m_sec06_play');
			}
		}
	}

	document.addEventListener('DOMContentLoaded', scheduleMobileHeaderSync);
	window.addEventListener('scroll', scheduleMobileHeaderSync, { passive: true });
	window.addEventListener('touchend', scheduleMobileHeaderSync, { passive: true });
	window.addEventListener('resize', checkSectionsInView);

$(function () {
	var totalSlides = 6;
	var currentIdx = 0;
	var autoTimer = null;
	var touchStartX = 0;

	function isMobile() {
		return window.innerWidth <= 991;
	}

	function pad2(n) {
		return n < 10 ? '0' + n : '' + n;
	}

	function renderSlide(idx) {
		currentIdx = ((idx % totalSlides) + totalSlides) % totalSlides;
		var movePct = -(currentIdx * (100 / totalSlides));
		$('.m_sec05_track').css('transform', 'translate3d(' + movePct + '%, 0, 0)');

		$('.m_num').text(pad2(currentIdx + 1));
		var fillPct = (((currentIdx + 1) / totalSlides) * 100).toFixed(4) + '%';
		$('.m_sec05_progress_bar').css('width', fillPct);

		var $slides = $('.m_s5_slide');
		$slides.removeClass('is-active');
		var $active = $slides.eq(currentIdx);
		if ($active.length) {
			void $active[0].offsetWidth;
			$active.addClass('is-active');
		}
	}

	function startLoop() {
		stopLoop();
		if (!isMobile()) return;
		autoTimer = setInterval(function () {
			renderSlide(currentIdx + 1);
		}, 3000);
	}

	function stopLoop() {
		if (autoTimer) {
			clearInterval(autoTimer);
			autoTimer = null;
		}
	}

	$('.m_sec05_slider_box')
		.off('touchstart.m5 touchend.m5')
		.on('touchstart.m5', function (e) {
			if (!isMobile()) return;
			stopLoop();
			touchStartX = e.originalEvent.touches[0].clientX;
		})
		.on('touchend.m5', function (e) {
			if (!isMobile()) return;
			var endX = e.originalEvent.changedTouches[0].clientX;
			var diff = touchStartX - endX;
			if (Math.abs(diff) > 35) {
				renderSlide(diff > 0 ? currentIdx + 1 : currentIdx - 1);
			}
			startLoop();
		});

	$(window).off('resize.m5').on('resize.m5', function () {
		if (isMobile()) {
			renderSlide(currentIdx);
			startLoop();
		} else {
			stopLoop();
		}
	});

	if ($('.m_sec05_track').length) {
		renderSlide(0);
		startLoop();
	}
});