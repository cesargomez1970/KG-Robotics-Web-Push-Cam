var header=document.querySelector('header.site');
  // Keep bookmarks to the earlier camera section working.
  if (location.hash === '#kg60' && document.getElementById('kgp77')) location.replace('#kgp77');
  addEventListener('scroll',function(){header.classList.toggle('scrolled',scrollY>10)});
  var menu=document.getElementById('menu'), burger=document.getElementById('burger');
  function showMenu(open) {
    menu.classList.toggle('open', open);
    burger.setAttribute('aria-expanded', String(open));
  }
  burger.addEventListener('click', () => showMenu(!menu.classList.contains('open')));
  menu.addEventListener('click', event => {
    if (event.target.closest('a')) showMenu(false);
  });
  document.addEventListener('keydown', event => {
    if (event.key === 'Escape' && menu.classList.contains('open')) {
      showMenu(false);
      burger.focus();
    }
  });

  

  // mobile dropdown toggle on family parent
  document.querySelectorAll('.menu>li.has>a').forEach(function(a){
    a.addEventListener('click',function(e){
      if(getComputedStyle(burger).display !== 'none'){
        var li=a.parentElement;
        if(!li.classList.contains('mopen')){ e.stopImmediatePropagation(); e.preventDefault(); li.classList.add('mopen'); }
      }
    },true);
  });

  // mobile nested groups inside mega menu
  document.querySelectorAll('.dropdown-group.has-sub>.dropdown-group-hd').forEach(function(a){
    a.addEventListener('click',function(e){
      if(getComputedStyle(burger).display !== 'none'){
        var group=a.parentElement;
        if(!group.classList.contains('gopen')){ e.stopImmediatePropagation(); e.preventDefault(); group.classList.add('gopen'); }
      }
    },true);
  });

  
  var heroSlides=document.querySelectorAll('.hero-slide');
  var heroOverlay=document.querySelector('.hero-overlay');
  var heroProductSlides=document.querySelectorAll('.hero-product-slide');
  if(heroSlides.length>1){
    var hsi=0;
    setInterval(function(){
      heroSlides[hsi].classList.remove('active');
      if(heroProductSlides.length){
        heroProductSlides[hsi % heroProductSlides.length].classList.remove('active');
      }
      hsi=(hsi+1)%heroSlides.length;
      heroSlides[hsi].classList.add('active');
      if(heroProductSlides.length){
        heroProductSlides[hsi % heroProductSlides.length].classList.add('active');
      }
      if(heroOverlay) heroOverlay.classList.toggle('light', hsi!==0);
    },5000);
  }

  document.querySelectorAll('[data-feature-reveal]').forEach(function(root){
    var items=root.querySelectorAll('.rapido-intro-features li');
    if(!items.length) return;
    var startAttr=root.getAttribute('data-feature-reveal');
    var startMs=startAttr==null||startAttr===''?0:Number(startAttr);
    if(isNaN(startMs)) startMs=0;
    var stepAttr=root.getAttribute('data-feature-step');
    var stepMs=stepAttr==null||stepAttr===''?500:Number(stepAttr);
    if(isNaN(stepMs)) stepMs=500;
    function run(){
      items.forEach(function(li,idx){
        if(li.classList.contains('reveal')) return;
        setTimeout(function(){li.classList.add('reveal');},idx*stepMs);
      });
    }
    if(startMs<=0) run();
    else setTimeout(run,startMs);
  });

  document.querySelectorAll('.pd-carousel').forEach(function(root){
    var slides=root.querySelectorAll('.pd-carousel-slide');
    if(slides.length<2) return;
    var ms=Number(root.getAttribute('data-interval'))||5200;
    var idx=0;
    setInterval(function(){
      slides[idx].classList.remove('active');
      idx=(idx+1)%slides.length;
      slides[idx].classList.add('active');
    },ms);
  });

  // Page and partner UI use the same language preference as the sign-in form.
  (function () {
    const links = Array.from(document.querySelectorAll('.langsel [data-lang]'));
    const languages = links.map(link => link.dataset.lang);
    const urlLanguage = new URL(location.href).searchParams.get('lang');
    const originalTitle = document.title;
    const texts = [];
    const attributes = [];
    const walker = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
    const parts = new Map();
    const key = value => value.trim().replace(/\s+/g, ' ');

    // Keep the original text nodes, emphasis, links and video state when switching.
    for (let node = walker.nextNode(); node; node = walker.nextNode()) {
      const parent = node.parentElement;
      const value = node.nodeValue;
      if (!value.trim() || parent.closest('script,style,.langsel')) continue;
      const heading = parent.closest('[data-pl-parts]');
      let polish;
      if (heading) {
        if (!parts.has(heading)) parts.set(heading, heading.dataset.plParts.split('|'));
        polish = parts.get(heading).shift();
      }
      texts.push({node, value, polish, translationKey: parent.dataset.i18nKey || value});
    }

    const names = ['placeholder', 'aria-label', 'title', 'alt', 'data-form-message',
      'data-play-label', 'data-pause-label', 'data-complete-label'];
    for (const name of names) {
      document.querySelectorAll('[' + name + ']').forEach(element => {
        attributes.push({element, name, value: element.getAttribute(name)});
      });
    }
    const meta = document.querySelector('meta[name="description"]');
    if (meta) attributes.push({element: meta, name: 'content', value: meta.content});

    function setLang(language) {
      if (!languages.includes(language)) language = 'en';
      const dictionary = DICT[language] || {};
      const lookup = value => Object.hasOwn(dictionary, key(value)) ? dictionary[key(value)] : undefined;
      const translate = value => lookup(value) ?? value;
      document.documentElement.lang = language;
      document.title = translate(originalTitle);
      texts.forEach(({node, value, polish, translationKey}) => {
        const translation = language === 'pl' && polish !== undefined ? polish : lookup(translationKey);
        node.nodeValue = translation == null ? value : value.replace(value.trim(), () => translation);
      });
      attributes.forEach(({element, name, value}) => element.setAttribute(name, translate(value)));
      document.querySelectorAll('[data-i18n-action]').forEach(element => {
        const template = element.dataset.i18nAction === 'open' ? 'Open {title} in a new tab' : 'Download {title}';
        element.setAttribute('aria-label', translate(template).replace('{title}', translate(element.dataset.documentTitle)));
      });
      links.forEach(link => {
        const selected = link.dataset.lang === language;
        link.classList.toggle('on', selected);
        if (selected) link.setAttribute('aria-current', 'true');
        else link.removeAttribute('aria-current');
      });
      document.querySelectorAll('[data-partner-login]').forEach(link => {
        const destination = new URL(link.href);
        destination.searchParams.set('lang', language);
        link.href = destination.href;
      });
      const logout = document.querySelector('form[data-logout]');
      if (logout) logout.action = '/__review/logout?lang=' + language;
      document.dispatchEvent(new Event('kg:language'));
    }

    let savedLanguage;
    try {
      savedLanguage = document.cookie.match(/(?:^|;\s*)kg_language=([a-z]{2})(?:;|$)/)?.[1];
    } catch { /* The URL still selects the language when cookies are disabled. */ }

    function chooseLanguage(language) {
      if (!languages.includes(language)) return;
      setLang(language);
      const url = new URL(location.href);
      url.searchParams.set('lang', language);
      history.replaceState(history.state, '', url);
      try {
        document.cookie = 'kg_language=' + language + '; Path=/; Max-Age=31536000; SameSite=Lax' +
          (location.protocol === 'https:' ? '; Secure' : '');
      } catch { /* The selection is still part of the current URL. */ }
    }

    window.setLang = chooseLanguage;
    links.forEach(link => link.addEventListener('click', event => {
      event.preventDefault();
      chooseLanguage(link.dataset.lang);
    }));
    if (languages.includes(urlLanguage)) chooseLanguage(urlLanguage);
    else setLang(savedLanguage);
  })();

  // Title scale nudge: mouse enter/leave only (never click / mousedown / focus)
  (function(){
    if(window.matchMedia&&window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    document.querySelectorAll('.title-call-block').forEach(function(block){
      block.addEventListener('mouseenter', function(){
        block.classList.add('is-title-call');
      });
      block.addEventListener('mouseleave', function(){
        block.classList.remove('is-title-call');
      });
    });
  })();
