const PROXY_CONFIG = {
	"/service1c": {
		// "target": "http://rn-rbs-test.samberi.com/hms/hs",
    // "target": "http://s20-hms-mobile.samberi.com",
    "target": "http://or-server.samberi.com/hms_mobile_test/hs", 
		"secure": false,
		"bypass": function (req, res, proxyOptions) {
	    //if (req.headers.accept.indexOf("html") !== -1) {
        //console.log("Skipping proxy for browser request.");
        //return "/index.html";
	    //}
	    req.headers["Authorization"] = "Basic SE1TOnF3ZTEyMw==";
		}
	},
  "/api/buyer-info": {
    "target": "http://s5-hms-mobile.samberi.com",
    "secure": false
  },
  "/api": {
    "target": "http://rn-hms-mobile-test.samberi.com",
    // "target": "http://s20-hms-mobile.samberi.com",
    "auth": "none",
    "secure": false
  },
  "/upload/iblock": {
	  "target": "http://s1-hms-mobile.samberi.com",
    "auth": "none",
    "secure": false
  },
  "/aorder": {
    "target": "http://s5-az01.samberi.com/KURS/API/",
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
  }
}

module.exports = PROXY_CONFIG;
