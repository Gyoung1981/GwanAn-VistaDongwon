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