/* m_main.js — 모바일 메인(<= 991px) 섹션 2·5·6 및 메인 헤더 톤 */
(function () {
	var MOBILE_MAX = 991;
	var isSyncing = false;
	var rafId = null;
	var resizeTimer = null;

	function isMobile() {
		return (window.innerWidth || document.documentElement.clientWidth) <= MOBILE_MAX;
	}

	function playMobileSec02() {
		if (!isMobile()) return;
		var sec02 = document.querySelector('.section_02');
		if (sec02 && !sec02.classList.contains('m_sec02_play')) {
			sec02.classList.add('m_sec02_play');
		}
	}

	function resetMobileSec02() {
		var sec02 = document.querySelector('.section_02');
		if (sec02 && sec02.classList.contains('m_sec02_play')) {
			sec02.classList.remove('m_sec02_play');
		}
	}

	function playMobileSec06() {
		if (!isMobile()) return;
		var sec06 = document.querySelector('.section_06');
		if (sec06 && !sec06.classList.contains('m_sec06_play')) {
			sec06.classList.add('m_sec06_play');
		}
	}

	function resetMobileSec06() {
		var sec06 = document.querySelector('.section_06');
		if (sec06 && sec06.classList.contains('m_sec06_play')) {
			sec06.classList.remove('m_sec06_play');
		}
	}

	function syncMainHeaderTone() {
		var header = document.querySelector('header.header');
		if (!header) return;

		if (!isMobile()) {
			header.classList.remove('m-header-light', 'm-header-dark');
			return;
		}

		// 서브페이지가 함께 로드된 경우 서브 헤더 톤 로직에 맡김
		if (document.querySelector('.m_sub_hero') || document.querySelector('.m_loc_container')) {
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

	function checkMainSections() {
		if (isSyncing) return;
		isSyncing = true;

		try {
			syncMainHeaderTone();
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

	function scheduleSync() {
		if (rafId) return;
		rafId = requestAnimationFrame(function () {
			rafId = null;
			checkMainSections();
		});
	}

	document.addEventListener('DOMContentLoaded', function () {
		scheduleSync();

		if (typeof MutationObserver === 'function') {
			var observer = new MutationObserver(function (mutations) {
				if (isSyncing || !isMobile()) return;
				for (var i = 0; i < mutations.length; i++) {
					var target = mutations[i].target;
					if (target && target.classList && (target.classList.contains('section') || target === document.body)) {
						scheduleSync();
						break;
					}
				}
			});
			observer.observe(document.body, { attributes: true, attributeFilter: ['class'] });
			var fullpageEl = document.getElementById('fullpage');
			if (fullpageEl) {
				observer.observe(fullpageEl, { attributes: true, subtree: true, attributeFilter: ['class'] });
			}
		}
	});

	window.addEventListener('scroll', scheduleSync, { passive: true });
	window.addEventListener('touchend', scheduleSync, { passive: true });
	window.addEventListener('resize', function () {
		clearTimeout(resizeTimer);
		resizeTimer = setTimeout(scheduleSync, 120);
	}, { passive: true });

	window.mSection02Motion = { play: playMobileSec02, reset: resetMobileSec02, check: checkMainSections };
	window.mSection06Motion = { play: playMobileSec06, reset: resetMobileSec06, check: checkMainSections };
})();

$(function () {
	var totalSlides = 6;
	var currentIdx = 0;
	var autoTimer = null;
	var touchStartX = 0;
	var resizeTimer = null;

	var sec05El = document.querySelector('.section_05');
	var mSec05Wrap = document.querySelector('.m_sec05_wrap');
	var $track = $('.m_sec05_track');
	var $slides = $('.m_s5_slide');
	var $num = $('.m_num');
	var $progressBar = $('.m_sec05_progress_bar');
	var trackEl = $track[0];

	if (!$track.length || !sec05El || !$slides.length) return;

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
		return rect.top < vh * 0.9 && rect.bottom > vh * 0.1;
	}

	function renderSlide(idx) {
		currentIdx = ((idx % totalSlides) + totalSlides) % totalSlides;
		var movePct = -(currentIdx * (100 / totalSlides));

		if (trackEl) {
			trackEl.style.transition = 'transform 0.45s ease';
			trackEl.style.transform = 'translate3d(' + movePct + '%, 0, 0)';
		}
		if ($num.length) $num.text(pad2(currentIdx + 1));
		if ($progressBar.length) {
			$progressBar.css('width', (((currentIdx + 1) / totalSlides) * 100).toFixed(4) + '%');
		}
		for (var i = 0; i < $slides.length; i++) {
			$slides[i].classList.toggle('is-active', i === currentIdx);
		}
	}

	function stopLoop() {
		if (autoTimer) {
			clearInterval(autoTimer);
			autoTimer = null;
		}
	}

	function startLoop() {
		if (autoTimer || !isSec05InViewport()) return;
		autoTimer = setInterval(function () {
			if (!isSec05InViewport()) {
				stopLoop();
				return;
			}
			renderSlide(currentIdx + 1);
		}, 2000);
	}

	function syncSec05Loop() {
		if (isSec05InViewport()) startLoop();
		else stopLoop();
	}

	$('.m_sec05_slider_box')
		.off('touchstart.m5 touchend.m5')
		.on('touchstart.m5', function (e) {
			if (!isMobile()) return;
			stopLoop();
			var touches = e.originalEvent && e.originalEvent.touches;
			if (touches && touches.length) touchStartX = touches[0].clientX;
		})
		.on('touchend.m5', function (e) {
			if (!isMobile()) return;
			var changed = e.originalEvent && e.originalEvent.changedTouches;
			if (changed && changed.length) {
				var diff = touchStartX - changed[0].clientX;
				if (Math.abs(diff) > 35) renderSlide(diff > 0 ? currentIdx + 1 : currentIdx - 1);
			}
			syncSec05Loop();
		});

	if (typeof window.IntersectionObserver === 'function') {
		var observerTarget = (mSec05Wrap && mSec05Wrap.offsetHeight > 0) ? mSec05Wrap : sec05El;
		var io = new IntersectionObserver(function (entries) {
			if (!isMobile()) {
				stopLoop();
				return;
			}
			var visible = entries.some(function (en) { return en.isIntersecting; });
			if (visible) startLoop();
			else stopLoop();
		}, { threshold: 0.1 });
		io.observe(observerTarget);
	}

	window.addEventListener('scroll', syncSec05Loop, { passive: true });
	document.addEventListener('scroll', syncSec05Loop, { passive: true, capture: true });
	window.addEventListener('touchend', syncSec05Loop, { passive: true });
	setInterval(syncSec05Loop, 500);

	$(window).off('resize.m5').on('resize.m5', function () {
		clearTimeout(resizeTimer);
		resizeTimer = setTimeout(function () {
			renderSlide(currentIdx);
			syncSec05Loop();
		}, 120);
	});

	renderSlide(0);
	stopLoop();
	setTimeout(syncSec05Loop, 250);
});