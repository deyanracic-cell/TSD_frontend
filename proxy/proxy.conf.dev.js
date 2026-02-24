const PROXY_CONFIG = {
	"/service1c": {
    // "target": "http://rn-rbs-test.samberi.com/hms/hs",
    // "target": "http://or-server.samberi.com/test_hms31/hs",
    "target": "http://or-server.samberi.com/Tsimbal_hms_eshop/hs",
		"secure": false,
		"bypass": function (req, res, proxyOptions) {
	    //if (req.headers.accept.indexOf("html") !== -1) {
        //console.log("Skipping proxy for browser request.");
        //return "/index.html";
	    //}
	    req.headers["Authorization"] = "Basic SE1TOnF3ZTEyMw==";
		},
    "router": function (req) {
      try {
        var server = req.headers.cookie.match(/hms_service1c=([\w/:\-.]+);?/);
        if (server && server[1]) {
          console.log(req.url + " : " + server[1]);
          return server[1];
        }
      } catch (e) { }
    }
	},
  "/api/buyer-info": {
    "target": "http://s5-hms-mobile.samberi.com",
    "secure": false
  },
  "/api": {
    "target": "http://localhost:8000",
    "auth": "none",
    "secure": false,
    "router": function (req) {
      try {
        var server = req.headers.cookie.match(/hms_serviceApi=([\w/:\-.]+);?/);
        if (server && server[1]) {
          console.log(req.url + " : " + server[1]);
          return server[1];
        }
      } catch (e) { }
    }
  },
  "/aorder": {
    "target": "http://s9-az01/KURS/API/",
    "secure": false,
    "pathRewrite": {"^/aorder": ""}
  },
  "/KURS": {
    "target": "http://10.21.3.30:8090/",
    "secure": false
  },
  "/cua": {
    "target": "http://or-server.samberi.com/CUA_Bogomyakov/hs/service1c",
    "secure": false,
    "bypass": function (req, res, proxyOptions) {
	    //if (req.headers.accept.indexOf("html") !== -1) {
        //console.log("Skipping proxy for browser request.");
        //return "/index.html";
      //}
      // console.log(req)
      // req.url = req.url.replace('/cua', '')
      // console.log(req.url)
	    req.headers["Authorization"] = "Basic Q1VBOkNVQUNVQQ==";
    },
    pathRewrite: function (path, req) { return path.replace('/cua', '') },
    // "toProxy": false
  },
  "/discount/hms": {
    // "target": "http://rc-log126:8001",
    "target": "https://hms-mobile-internet.samberi.com/discount/hms",
    "secure": false,
    "bypass": function (req, res, proxyOptions) {
      req.headers["Authorization"] = "Basic SE1TOnF3ZXIxMjM0"
    },
    "pathRewrite": {"^/discount": ""}
  },
  "/workgroups": {
	  "target": "http://rn-hms-mobile-test.samberi.com",
    "sercure": false,
    "router": function (req) {
	    console.log(req);
	    return "http://ya.ru";
    }
    /*"bypass": function (req, res, proxyOption) {
	    console.log(proxyOption);
	    proxyOption.target = 'http://rn-rbs-test.samberi.com/hms/hs/';
    }*/
  },
  "/shop-samberi": {
    target: "https://shop.samberi.com",
    secure: false,
    changeOrigin: true,
    pathRewrite: {"^/shop-samberi": ""}
  }
};

module.exports = PROXY_CONFIG;
