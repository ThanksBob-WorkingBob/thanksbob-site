const p = location.pathname, s = location.search + location.hash;
location.replace(/^\/admin(\/|$)/.test(p) ? 'https://app.thanksbob.app/admin/' + s : /^\/site(\/|$)/.test(p) ? (p.replace(/^\/site\/?/, '/')) + s : '/');
