/**
 * Created by golushko.p on 17.08.2017.
 */
 makePhotoCallback = function (resultStr, params) {
    // костыль из-за дублирования кавычек "" из Java
    resultStr = resultStr.substring(1, resultStr.length -1);
    result = JSON.parse(resultStr);
    // console.log(result);
  };
