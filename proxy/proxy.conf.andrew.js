const PROXY_CONFIG = {
	"/service1c": {
		// "target": "http://rn-rbs-test.samberi.com/hms/hs",
    "target": "http://or-server.samberi.com/hms_mobile_test/hs",
		"secure": false,
		"bypass": function (req, res, proxyOptions) {
	    req.headers["Authorization"] = "Basic SE1TOnF3ZTEyMw==";
		}
	},
  "/api/buyer-info": {
    "target": "http://s5-hms-mobile.samberi.com",
    "secure": false
  },
  "/api": {
    "target": "http://rc-log126:8001",
    "auth": "none",
    "secure": false
  },
  "/upload/iblock": {
	  "target": "http://s1-hms-mobile.samberi.com",
    "auth": "none",
    "secure": false
  },
  "/aorder": {
    "target": " http://s4-az01/KURS/API/",
    "secure": false,
    "pathRewrite": {"^/aorder": ""}
  },
  "/KURS": {
    "target": "http://10.21.3.30:8090/",
    "secure": false
  },
  "/cua": {
    "target": "http://rn-cua.samberi.com/CUAHTTP/hs/service1c",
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
  "/shop-samberi": {
	  target: "https://shop.samberi.com",
    secure: false,
    changeOrigin: true,
    pathRewrite: {"^/shop-samberi": ""}
  }
};

module.exports = PROXY_CONFIG;
