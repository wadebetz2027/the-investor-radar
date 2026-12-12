// While settings.site.draft is true, every guide builds (with a compliance badge) for review.
// Once the site is live, only guides marked "Approved by Nicole" are built at all.
export default {
  layout: "layouts/guide.njk",
  eleventyComputed: {
    permalink: data => (!data.settings.site.draft && data.compliance_status !== "approved")
      ? false : `/guides/${data.slug || data.page.fileSlug}/`,
    eleventyExcludeFromCollections: data => !data.settings.site.draft && data.compliance_status !== "approved"
  }
};
