// Keep the multi-site chooser accessible without interrupting a visitor's main goal.
export const healthHref = "/health";
export const PORTAL_KEY = "rfc-portal";

/** The homepage is the default landing page. The overlay is opt-in via ?portal=1;
 * /portal remains a dedicated discovery page. Explicit portal=0 wins.
 */
export function shouldShowPortal(search: string): boolean {
  const params = new URLSearchParams(search);
  return !params.getAll("portal").includes("0") && params.getAll("portal").includes("1");
}

export const PORTAL_BOOT = `(function(){try{
var p=new URLSearchParams(location.search);
if(p.getAll("portal").includes("0")||!p.getAll("portal").includes("1"))return;
document.documentElement.setAttribute("data-portal","show");
}catch(e){}})();`;
