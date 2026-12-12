// While settings.site.draft is true, every article builds (with a compliance badge) for review.
// Once the site is live, only articles marked "Approved by Nicole" are built at all.
export default {
  layout: "layouts/article.njk",
  eleventyComputed: {
    permalink: data => (!data.settings.site.draft && data.compliance_status !== "approved")
      ? false : `/learn/${data.slug || data.page.fileSlug}/`,
    eleventyExcludeFromCollections: data => !data.settings.site.draft && data.compliance_status !== "approved"
  }
};
