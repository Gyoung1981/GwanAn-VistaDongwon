$(function(){

	//load
	$(window).load(function(){
		$('body').css({
				'visibility':'visible', 'opacity':1
		});
	});
	
	
	//header menu
	$(document).ready(function($) {
		var isTouchDevice = 'ontouchstart' in window || navigator.msMaxTouchPoints;
	function syncDropMenuPos() {
	var $nav = $('.header .nav').first();
	var $drop = $('.header .drop_menu .drop').first();
	if (!$nav.length || !$drop.length) return;

	var navLeft = $nav.offset().left;
	$drop.css({
		position: 'absolute',
		left: navLeft + 'px',
		right: 'auto',
		marginLeft: 0,
		marginRight: 0
	});
}

$('.header .nav, .drop_menu').on('mouseenter focusin', function () {
	syncDropMenuPos();
});

$(window).on('resize', function () {
	syncDropMenuPos();
});
			//header menu dropdown
			$('.header .nav, .drop_menu').on('mouseenter focusin', function(){
				$(".drop_menu").stop().fadeIn(400);
			});

			$('.header .nav, .drop_menu').on('mouseleave focusout', function(){
				$(".drop_menu").stop().fadeOut(400);
			});


			$(".header .nav li").mouseover(function(){
				$('.header .nav li').removeClass('on');
				$(this).addClass('on');
			});
			

			$(".header .drop_menu .drop > li").mouseover(function () {
				//alert('ok');
				$(".header .nav li").removeClass("on");
				$(this).addClass("on");
				var activemenu = $(this).attr("rel");
				$("#" + activemenu).addClass('on')
			})

			$(".header").mouseleave(function(){
				$(".header .nav li").removeClass("on");
			});
		});

	//backtop
	$(window).scroll(function(){
		var WT = $(window).scrollTop(),
			Wh = $(window).height(),
			Dh = $(document).height(),
			Fh = $(".footer").innerHeight();

		if (WT > Dh-Wh-Fh) {
			$(".back-top span").removeClass('fixed');
		} else {
			$(".back-top span").addClass('fixed');
		}

		 if ($(this).scrollTop() > 100) { 
		   $('.back-top span').addClass("show");  
		} else { 
			 $('.back-top span').removeClass("show"); 
		} 
	});

	$('.back-top').click(function(){
			$('body, html').animate({ scrollTop: 0 }, 700); return false; 
	});

// mobile nav drawer (<= 991px)
	var $drawer = $('#mNavDrawer');

	$(document).on('click', '.m_menu_open_btn, .m_menu_btn', function (e) {
		if (window.innerWidth > 991) return;
		e.preventDefault();
		e.stopPropagation();
		$drawer.addClass('is-open').attr('aria-hidden', 'false');
		$('html, body').css('overflow', 'hidden');
	});

	$(document).on('click', '#mNavCloseBtn', function () {
		$drawer.removeClass('is-open').attr('aria-hidden', 'true');
		$('html, body').css('overflow', '');
	});

	$(document).on('click', '.m_nav_item.has-sub > .m_nav_depth1', function () {
		var $parent = $(this).closest('.m_nav_item');
		var isAlreadyOpen = $parent.hasClass('is-active');

		$('.m_nav_item.has-sub').removeClass('is-active').find('.m_nav_depth2').stop(true, true).slideUp(180);

		if (!isAlreadyOpen) {
			$parent.addClass('is-active').find('.m_nav_depth2').stop(true, true).slideDown(180);
		}
	});

	// mobile subpage 2-depth dropdowns (<= 991px)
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

	$(document).on('click', '.m_sub_dd_btn', function (e) {
		if (window.innerWidth > 991) return;
		e.preventDefault();
		e.stopPropagation();

		var $col = $(this).closest('.m_sub_dd_col');
		var isOpen = $col.hasClass('is-open');

		$('.m_sub_dd_col').removeClass('is-open').find('.m_sub_dd_btn').attr('aria-expanded', 'false');

		if (!isOpen) {
			$col.addClass('is-open').find('.m_sub_dd_btn').attr('aria-expanded', 'true');
		}
	});

	$(document).on('click', '#mDepth1Dropdown .m_sub_dd_list a', function (e) {
		if (window.innerWidth > 991) return;
		var depth1Name = $(this).attr('data-depth1');
		var subItems = mSubMenus[depth1Name];

		if (subItems && subItems.length) {
			e.preventDefault();
			e.stopPropagation();

			$('#mDepth1Current').text(depth1Name);

			var listHtml = '';
			for (var i = 0; i < subItems.length; i++) {
				listHtml += '<li><a href="' + subItems[i].href + '">' + subItems[i].title + '</a></li>';
			}
			$('#mDepth2List').html(listHtml);
			$('#mDepth2Current').text(subItems[0].title);

			$('#mDepth1Dropdown').removeClass('is-open').find('.m_sub_dd_btn').attr('aria-expanded', 'false');
			$('#mDepth2Dropdown').addClass('is-open').find('.m_sub_dd_btn').attr('aria-expanded', 'true');
		}
	});

	$(document).on('click', function (e) {
		if (!$(e.target).closest('.m_sub_dd_col').length) {
			$('.m_sub_dd_col').removeClass('is-open').find('.m_sub_dd_btn').attr('aria-expanded', 'false');
		}
	});

});

$(function() {
	$(document).on('click', '.route_menu li.home a, .route_menu li.home img[src*="icon_home.png"]', function(e) {
		if (window.innerWidth < 992) return;
		e.preventDefault();
		e.stopPropagation();
		window.location.href = 'index.html';
	});
});



(function () {
	var PC_MIN_WIDTH = 992;

	function ensureFloatingVisitButton() {
		if (window.innerWidth < PC_MIN_WIDTH || !document.body) return;
		if (document.querySelector(".open_banner_bt")) return;

		var btn = document.createElement("a");
		btn.href = "visit.html";
		btn.className = "open_banner_bt";
		btn.setAttribute("aria-label", "방문예약");
		btn.innerHTML =
			'<span class="bg"></span>' +
			'<span class="inner_circle">' +
			'<span class="visit_label">방문예약</span>' +
			"</span>";
		document.body.appendChild(btn);
	}

	if (document.readyState === "loading") {
		document.addEventListener("DOMContentLoaded", ensureFloatingVisitButton);
	} else {
		ensureFloatingVisitButton();
	}
	window.addEventListener("load", ensureFloatingVisitButton);
	window.addEventListener("resize", ensureFloatingVisitButton);
})();