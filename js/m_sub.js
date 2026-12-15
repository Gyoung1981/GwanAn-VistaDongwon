/* m_sub.js — 모바일(<= 991px) 공통 헤더·드로어·서브 메뉴·방문예약 배너 */
(function () {
	var MOBILE_MAX = 991;
	var rafId = null;

	var mSubMenus = {
		'사업안내': [
			{ title: '사업개요', href: 'business.php.html' },
			{ title: '브랜드소개', href: 'brand.php.html' },
			{ title: '입지환경', href: 'position.php.html' },
			{ title: '프리미엄6', href: 'premium.php.html' },
			{ title: '오시는길', href: 'location.php.html' }
		],
		'단지안내': [
			{ title: '단지배치도', href: 'cpx_layout.php.html' },
			{ title: '동호수배치도', href: 'no_layout.php.html' },
			{ title: '커뮤니티', href: 'community.php.html' },
			{ title: '스마트시스템', href: 'system.php.html' },
			{ title: '구내용 이동통신설비 협의서', href: 'agreement.php.html' }
		],
		'세대안내': [
			{ title: '평면안내', href: 'unitplan.php.html' },
			{ title: 'E모델하우스', href: 'vr.php.html?CATE=01' },
			{ title: '인테리어', href: 'interior.php.html' },
			{ title: '마감재리스트', href: 'finishing.php.html' }
		],
		'분양안내': [
			{ title: '모집공고', href: 'member_rec_anc.php.html' },
			{ title: '방문예약', href: 'visit.html' }
		],
		'홍보센터': [
			{ title: '언론보도', href: 'news.php.html' },
			{ title: '홍보영상', href: 'promotion.php.html' },
			{ title: '이벤트당첨자', href: 'winner.php.html' }
		],
		'관심고객등록': [
			{ title: '관심고객등록', href: 'registration.php.html' }
		]
	};

	function isMobile() {
		return (window.innerWidth || document.documentElement.clientWidth) <= MOBILE_MAX;
	}

	function syncLogoLinks() {
		document.querySelectorAll('header .logo, .m_nav_logo a').forEach(function (logo) {
			logo.setAttribute('href', 'index.html');
		});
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
		document.querySelectorAll('.m_menu_open_btn, .m_menu_btn').forEach(function (btn) {
			ensureBurgerLines(btn);
			btn.classList.toggle('is-open', isOpen);
			btn.setAttribute('aria-expanded', isOpen ? 'true' : 'false');
			btn.setAttribute('aria-label', isOpen ? '메뉴닫기' : '메뉴열기');
		});
	}

	function parseColor(str) {
		if (!str || str === 'transparent' || str === 'none') return null;
		var m = str.match(/rgba?\(([^)]+)\)/i);
		if (!m) return null;
		var p = m[1].split(',').map(function (v) { return parseFloat(v.trim()); });
		if (p.length < 3 || p.some(isNaN)) return null;
		var a = p.length >= 4 && !isNaN(p[3]) ? p[3] : 1;
		if (a <= 0.05) return null;
		return { r: p[0], g: p[1], b: p[2], a: a };
	}

	function getLuminance(c) {
		function ch(v) {
			var s = v / 255;
			return s <= 0.03928 ? s / 12.92 : Math.pow((s + 0.055) / 1.055, 2.4);
		}
		return 0.2126 * ch(c.r) + 0.7152 * ch(c.g) + 0.0722 * ch(c.b);
	}

	function findBgColor(el) {
		var cur = el;
		while (cur && cur !== document.documentElement) {
			var parsed = parseColor(window.getComputedStyle(cur).backgroundColor);
			if (parsed) return parsed;
			cur = cur.parentElement;
		}
		return parseColor(window.getComputedStyle(document.body).backgroundColor) || { r: 255, g: 255, b: 255, a: 1 };
	}

	function syncHeaderByBackground() {
		var header = document.querySelector('header.header');
		if (!header) return;

		if (!isMobile()) {
			header.classList.remove('m-header-light', 'm-header-dark');
			return;
		}

		if (document.body.classList.contains('m-nav-open')) {
			header.classList.remove('m-header-light');
			header.classList.add('m-header-dark');
			return;
		}

		var rect = header.getBoundingClientRect();
		var x = Math.round(window.innerWidth / 2);
		var y = Math.min(window.innerHeight - 2, Math.max(2, Math.round(rect.bottom + 8)));
		var stack = document.elementsFromPoint(x, y) || [];
		var tone = 'dark';

		for (var i = 0; i < stack.length; i++) {
			var item = stack[i];
			if (!item || item === header || header.contains(item)) continue;
			if (item.closest && (item.closest('header') || item.closest('#mNavDrawer') || item.closest('.m_sub_visit_banner'))) {
				continue;
			}
			var bg = findBgColor(item);
			if (bg) {
				tone = getLuminance(bg) > 0.45 ? 'light' : 'dark';
				break;
			}
		}

		header.classList.toggle('m-header-light', tone === 'light');
		header.classList.toggle('m-header-dark', tone === 'dark');
	}

	function scheduleHeaderSync() {
		if (rafId) return;
		rafId = window.requestAnimationFrame(function () {
			rafId = null;
			syncHeaderByBackground();
		});
	}

	function closeAllSubDropdowns() {
		document.querySelectorAll('.m_sub_dd_col').forEach(function (c) {
			c.classList.remove('is-open');
			var b = c.querySelector('.m_sub_dd_btn');
			if (b) b.setAttribute('aria-expanded', 'false');
		});
	}

	function openDrawer() {
		var drawer = document.getElementById('mNavDrawer');
		if (!drawer) return;
		drawer.classList.add('is-open');
		drawer.setAttribute('aria-hidden', 'false');
		document.body.classList.add('m-nav-open');
		syncMenuButtons(true);
		syncHeaderByBackground();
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
		syncHeaderByBackground();
		if (window.mSection02Motion && typeof window.mSection02Motion.check === 'function') {
			window.mSection02Motion.check();
		}
		document.documentElement.style.overflow = '';
		document.body.style.overflow = '';
	}

	function initMobileSubUI() {
		syncLogoLinks();
		syncMenuButtons(document.body.classList.contains('m-nav-open'));
		syncHeaderByBackground();
	}

	if (document.readyState === 'loading') {
		document.addEventListener('DOMContentLoaded', initMobileSubUI);
	} else {
		initMobileSubUI();
	}

	window.addEventListener('load', syncHeaderByBackground);
	window.addEventListener('scroll', scheduleHeaderSync, { passive: true });
	window.addEventListener('resize', function () {
		initMobileSubUI();
		scheduleHeaderSync();
	}, { passive: true });

	document.addEventListener('click', function (e) {
		var target = e.target;

		var logoLink = target.closest('header .logo, .m_nav_logo a');
		if (logoLink) {
			logoLink.setAttribute('href', 'index.html');
			closeDrawer();
			if (isMobile() && window.location.href.indexOf('business') !== -1) {
				e.preventDefault();
				e.stopPropagation();
				window.location.href = 'index.html';
			}
			return;
		}

		if (!isMobile()) return;

		var openBtn = target.closest('.m_menu_open_btn, .m_menu_btn');
		if (openBtn) {
			e.preventDefault();
			e.stopPropagation();
			var drawer = document.getElementById('mNavDrawer');
			if (drawer && drawer.classList.contains('is-open')) closeDrawer();
			else openDrawer();
			return;
		}

		var closeBtn = target.closest('#mNavCloseBtn, .m_nav_close');
		if (closeBtn) {
			e.preventDefault();
			e.stopPropagation();
			closeDrawer();
			return;
		}

		var depth1Btn = target.closest('#mNavDrawer .m_nav_item.has-sub > .m_nav_depth1');
		if (depth1Btn) {
			e.preventDefault();
			e.stopPropagation();
			var item = depth1Btn.closest('.m_nav_item');
			var willOpen = item && !item.classList.contains('is-active');

			document.querySelectorAll('#mNavDrawer .m_nav_item.has-sub').forEach(function (el) {
				el.classList.remove('is-active');
				var sub = el.querySelector('.m_nav_depth2');
				if (sub) sub.style.display = 'none';
			});

			if (willOpen && item) {
				item.classList.add('is-active');
				var subMenu = item.querySelector('.m_nav_depth2');
				if (subMenu) subMenu.style.display = 'block';
			}
			return;
		}

		var navLink = target.closest('#mNavDrawer a[href]');
		if (navLink) {
			var href = navLink.getAttribute('href');
			if (href && href !== '#' && !href.toLowerCase().startsWith('javascript:')) {
				e.stopPropagation();
				closeDrawer();
			}
			return;
		}

		var depth1DdLink = target.closest('#mDepth1Dropdown .m_sub_dd_list a');
		if (depth1DdLink) {
			var depth1Name = depth1DdLink.getAttribute('data-depth1');
			var subItems = mSubMenus[depth1Name];
			if (subItems && subItems.length) {
				e.preventDefault();
				e.stopPropagation();
				var cur1 = document.getElementById('mDepth1Current');
				var list2 = document.getElementById('mDepth2List');
				var cur2 = document.getElementById('mDepth2Current');
				if (cur1) cur1.textContent = depth1Name;
				if (list2) {
					list2.innerHTML = subItems.map(function (it) {
						return '<li><a href="' + it.href + '">' + it.title + '</a></li>';
					}).join('');
				}
				if (cur2) cur2.textContent = subItems[0].title;

				closeAllSubDropdowns();
				var dd2 = document.getElementById('mDepth2Dropdown');
				if (dd2) {
					dd2.classList.add('is-open');
					var btn2 = dd2.querySelector('.m_sub_dd_btn');
					if (btn2) btn2.setAttribute('aria-expanded', 'true');
				}
			}
			return;
		}

		var ddBtn = target.closest('.m_sub_dd_btn');
		if (ddBtn) {
			e.preventDefault();
			e.stopPropagation();
			var col = ddBtn.closest('.m_sub_dd_col');
			var willOpenDd = col && !col.classList.contains('is-open');
			closeAllSubDropdowns();
			if (willOpenDd && col) {
				col.classList.add('is-open');
				ddBtn.setAttribute('aria-expanded', 'true');
			}
			return;
		}

		if (!target.closest('.m_sub_dd_col')) {
			closeAllSubDropdowns();
		}
	}, true);
})();