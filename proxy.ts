import { NextResponse, type NextRequest } from "next/server";
import {
  getUserFromSession,
  updateUserSessionExpiration,
} from "./auth/core/session";
import { homePath } from "./auth/homePath";

const privateRoutes = ["/private"];
const adminRoutes = ["/admin"];
const registerRoutesProvider = ["/registerForms", "/registerForms/provider"];
const registerRoutesCustomer = ["/registerForms", "/registerForms/customer"];
const providerPage = /^\/book\/([^/]+)\/?$/;
const uuid = /^[0-9a-f]{8}(-[0-9a-f]{4}){3}-[0-9a-f]{12}$/i;

export async function proxy(request: NextRequest) {
  const response = (await middlewareAuth(request)) ?? NextResponse.next();

  // Link prefetches are not visits: skip the session refresh so they cost no Redis call.
  const isPrefetch =
    request.headers.has("next-router-prefetch") ||
    request.headers.get("sec-purpose")?.includes("prefetch") ||
    request.headers.get("purpose") === "prefetch";
  if (isPrefetch) return response;

  await updateUserSessionExpiration({
    set: (key, value, options) => {
      response.cookies.set({ ...options, name: key, value });
    },
    get: (key) => request.cookies.get(key),
  });

  return response;
}

async function middlewareAuth(request: NextRequest) {
  // A malformed provider id can't exist. The page streams, so only the proxy can still answer 404.
  const providerId = request.nextUrl.pathname.match(providerPage)?.[1];
  if (providerId && !uuid.test(providerId)) {
    return NextResponse.rewrite(new URL("/404", request.url));
  }
  // private page
  if (privateRoutes.includes(request.nextUrl.pathname)) {
    const user = await getUserFromSession(request.cookies);
    if (user == null) {
      return NextResponse.redirect(new URL("/authPage", request.url));
    }
  }
  // admin page
  if (adminRoutes.includes(request.nextUrl.pathname)) {
    const user = await getUserFromSession(request.cookies);
    if (user == null) {
      return NextResponse.redirect(new URL("/authPage", request.url));
    }
    if (user.role !== "admin") {
      return NextResponse.redirect(new URL(homePath(user), request.url));
    }
  }
  // register provider page
  if (registerRoutesProvider.includes(request.nextUrl.pathname)) {
    const user = await getUserFromSession(request.cookies);
    if (user == null) {
      return NextResponse.redirect(new URL("/authPage", request.url));
    }
    if (user.role !== "provider") {
      return NextResponse.redirect(new URL(homePath(user), request.url));
    }
   
    if (user.isProfileComplete !== "toRegister") {
      return NextResponse.redirect(new URL(homePath(user), request.url));
    }
  }

  // register customer page
  if (registerRoutesCustomer.includes(request.nextUrl.pathname)) {
    const user = await getUserFromSession(request.cookies);
    if (user == null) {
      return NextResponse.redirect(new URL("/authPage", request.url));
    }
    if (user.role !== "user") {
      return NextResponse.redirect(new URL(homePath(user), request.url));
    }
   
    if (user.isProfileComplete !== "toRegister") {
      return NextResponse.redirect(new URL(homePath(user), request.url));
    }
  }
}

export const config = {
  matcher: [
    // Skip Next.js internals and all static files, unless found in search params
    "/((?!_next|[^?]*\\.(?:html?|css|js(?!on)|jpe?g|webp|png|gif|svg|ttf|woff2?|ico|csv|docx?|xlsx?|zip|webmanifest)).*)",
  ],
};
