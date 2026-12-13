(function () {
	function syncLogoLinks() {
		var logos = document.querySelectorAll('header .logo, .m_nav_logo a');
		logos.forEach(function (logo) {
			logo.setAttribute('href', 'index.htm');
		});
	}

	function isMobile() {
		return window.innerWidth <= 991;
	}

	function ensureBurgerLines(btn) {
		if (!btn || btn.querySelector('.m_burger_box')) return;
		var box = document.createElement('span');
		box.className = 'm_burger_box';
		box.setAttribute('aria-hidden', 'true');
		for (var i = 0; i < 3; i++) {
			var line = document.createElement('span');
			line.className = 'm_burger_line';
			box.appendChild(line);
		}
		btn.insertBefore(box, btn.firstChild);
	}

	function syncMenuButtons(isOpen) {
		var btns = document.querySelectorAll('.m_menu_open_btn, .m_menu_btn');
		btns.forEach(function (btn) {
			ensureBurgerLines(btn);
			btn.classList.toggle('is-open', isOpen);
			btn.setAttribute('aria-expanded', isOpen ? 'true' : 'false');
			btn.setAttribute('aria-label', isOpen ? '메뉴닫기' : '메뉴열기');
		});
	}

	function syncDrawerHeaderTone(isOpen) {
		var header = document.querySelector('header.header');
		if (!header || !isMobile()) return;
		if (isOpen) {
			header.classList.remove('m-header-light');
			header.classList.add('m-header-dark');
		} else if (window.mSection02Motion && typeof window.mSection02Motion.check === 'function') {
			window.mSection02Motion.check();
		}
	}

	function openDrawer() {
		var drawer = document.getElementById('mNavDrawer');
		if (!drawer) return;
		drawer.classList.add('is-open');
		drawer.setAttribute('aria-hidden', 'false');
		document.body.classList.add('m-nav-open');
		syncMenuButtons(true);
		syncDrawerHeaderTone(true);
		document.documentElement.style.overflow = 'hidden';
		document.body.style.overflow = 'hidden';
	}

	function closeDrawer() {
		var drawer = document.getElementById('mNavDrawer');
		if (!drawer) return;
		drawer.classList.remove('is-open');
		drawer.setAttribute('aria-hidden', 'true');
		document.body.classList.remove('m-nav-open');
		syncMenuButtons(false);
		syncDrawerHeaderTone(false);
		document.documentElement.style.overflow = '';
		document.body.style.overflow = '';
	}

	function initMobileNavUI() {
		syncLogoLinks();
		syncMenuButtons(document.body.classList.contains('m-nav-open'));
	}

	if (document.readyState === 'loading') {
		document.addEventListener('DOMContentLoaded', initMobileNavUI);
	} else {
		initMobileNavUI();
	}
	window.addEventListener('resize', initMobileNavUI);

	document.addEventListener('click', function (e) {
		var target = e.target;

		// 0) 상단 헤더 로고 및 메뉴 서랍 로고 클릭 시 메인(index.htm)으로 이동
		var logoLink = target.closest('header .logo, .m_nav_logo a');
		if (logoLink) {
			logoLink.setAttribute('href', 'index.htm');
			closeDrawer();
			if (isMobile() && window.location.href.indexOf('business') !== -1) {
				e.preventDefault();
				e.stopPropagation();
				window.location.href = 'index.htm';
			}
			return;
		}

		if (!isMobile()) return;

		// 1) 상단 햄버거/X 버튼 토글
		var openBtn = target.closest('.m_menu_open_btn, .m_menu_btn');
		if (openBtn) {
			e.preventDefault();
			e.stopPropagation();
			var drawer = document.getElementById('mNavDrawer');
			if (drawer && drawer.classList.contains('is-open')) {
				closeDrawer();
			} else {
				openDrawer();
			}
			return;
		}

		// 2) 서랍 내부 닫기 버튼(중복 제거 시 숨김 처리되더라도 안전하게 유지)
		var closeBtn = target.closest('#mNavCloseBtn, .m_nav_close');
		if (closeBtn) {
			e.preventDefault();
			e.stopPropagation();
			closeDrawer();
			return;
		}

		// 3) 서랍 내 1차 메뉴 아코디언 토글
		var depth1Btn = target.closest('#mNavDrawer .m_nav_item.has-sub > .m_nav_depth1');
		if (depth1Btn) {
			e.preventDefault();
			e.stopPropagation();

			var item = depth1Btn.closest('.m_nav_item');
			var allItems = document.querySelectorAll('#mNavDrawer .m_nav_item.has-sub');
			var willOpen = !item.classList.contains('is-active');

			allItems.forEach(function (el) {
				el.classList.remove('is-active');
				var sub = el.querySelector('.m_nav_depth2');
				if (sub) sub.style.display = 'none';
			});

			if (willOpen) {
				item.classList.add('is-active');
				var subMenu = item.querySelector('.m_nav_depth2');
				if (subMenu) subMenu.style.display = 'block';
			}
			return;
		}

		// 4) 서랍 내 링크 클릭 시 서랍만 닫고 기본 이동
		var navLink = target.closest('#mNavDrawer a[href]');
		if (navLink) {
			var href = navLink.getAttribute('href');
			if (href && href !== '#' && !href.toLowerCase().startsWith('javascript:')) {
				e.stopPropagation();
				closeDrawer();
			}
			return;
		}

		// 5) 2단 브레드크럼 드롭다운 토글
		var ddBtn = target.closest('.m_sub_dd_btn');
		if (ddBtn) {
			e.preventDefault();
			e.stopPropagation();
			var col = ddBtn.closest('.m_sub_dd_col');
			var willOpenDd = col && !col.classList.contains('is-open');

			document.querySelectorAll('.m_sub_dd_col').forEach(function (c) {
				c.classList.remove('is-open');
				var b = c.querySelector('.m_sub_dd_btn');
				if (b) b.setAttribute('aria-expanded', 'false');
			});

			if (willOpenDd && col) {
				col.classList.add('is-open');
				ddBtn.setAttribute('aria-expanded', 'true');
			}
			return;
		}

		// 바깥 클릭 시 2단 드롭다운 닫기
		if (!target.closest('.m_sub_dd_col')) {
			document.querySelectorAll('.m_sub_dd_col').forEach(function (c) {
				c.classList.remove('is-open');
				var b = c.querySelector('.m_sub_dd_btn');
				if (b) b.setAttribute('aria-expanded', 'false');
			});
		}
	}, true);
})();

$(function () {
	if (window.innerWidth > 991) return;

	// 기존 중복 배너 제거
	$('.m_sub_visit_fixed, .m_sub_visit_banner, .open_banner_bt').remove();

	// 모바일 메인(index.htm)과 100% 동일한 구조
	var $banner = $(
		'<a href="visit.html" class="m_sub_visit_banner" aria-label="방문예약">' +
			'<span class="bg"></span>' +
			'<span class="visit_label">방문예약</span>' +
		'</a>'
	);

	$('body').append($banner);

	// 드래그 이동 기능 (필요 없으면 이 아래 블록은 지우셔도 됩니다)
	var isDragging = false, hasMoved = false, startX = 0, startY = 0, origLeft = 0, origTop = 0;

	$banner.on('touchstart mousedown', function (e) {
		var point = e.type === 'touchstart' ? e.originalEvent.touches[0] : e;
		var rect = this.getBoundingClientRect();
		isDragging = true;
		hasMoved = false;
		startX = point.clientX;
		startY = point.clientY;
		origLeft = rect.left;
		origTop = rect.top;
		$(this).css({
			left: origLeft + 'px',
			top: origTop + 'px',
			right: 'auto',
			bottom: 'auto'
		}).addClass('is-dragging');
	});

	$(document).on('touchmove mousemove', function (e) {
		if (!isDragging) return;
		var point = e.type === 'touchmove' ? e.originalEvent.touches[0] : e;
		var dx = point.clientX - startX;
		var dy = point.clientY - startY;
		if (Math.abs(dx) > 4 || Math.abs(dy) > 4) hasMoved = true;
		if (hasMoved) {
			if (e.cancelable) e.preventDefault();
			var maxLeft = window.innerWidth - $banner.outerWidth();
			var maxTop = window.innerHeight - $banner.outerHeight();
			var nextLeft = Math.max(8, Math.min(maxLeft - 8, origLeft + dx));
			var nextTop = Math.max(8, Math.min(maxTop - 8, origTop + dy));
			$banner.css({ left: nextLeft + 'px', top: nextTop + 'px' });
		}
	});

	$(document).on('touchend mouseup', function () {
		if (!isDragging) return;
		isDragging = false;
		$banner.removeClass('is-dragging');
	});

	$banner.on('click', function (e) {
		if (hasMoved) {
			e.preventDefault();
			hasMoved = false;
		}
	});
});