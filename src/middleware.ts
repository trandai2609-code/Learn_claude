import createMiddleware from "next-intl/middleware";
import { routing } from "./i18n/routing";

export default createMiddleware(routing);

export const config = {
  // Skip API, Next internals, generated icons and any path with a file extension.
  matcher: ["/((?!api|_next|_vercel|pwa-icon|apple-icon|icon|.*\\..*).*)"],
};
