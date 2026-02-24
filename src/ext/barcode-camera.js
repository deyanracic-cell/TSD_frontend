scanCallback = function (result, params) {
  var event = new CustomEvent("photoBarcodeEvent", {
    detail: result
  });

  document.dispatchEvent(event);
};
