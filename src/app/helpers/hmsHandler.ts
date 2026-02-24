export function hmsResponseHandler(ans) {
  if (ans['error'] || ans['errorCode']) {
    throw new Error(ans['mes'] || ans['message'] || '');
  }
  return ans;
}
