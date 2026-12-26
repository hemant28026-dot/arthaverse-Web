import { getRouteApi } from "@tanstack/react-router";

const rootApi = getRouteApi("__root__");
/** Business contact details managed from the admin area. Empty values mean "not confirmed yet". */
export const useSiteSettings = () => rootApi.useLoaderData();
