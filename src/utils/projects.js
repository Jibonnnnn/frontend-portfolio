function searchText(project) {
  return [project?.title, project?.summary, ...(project?.tech ?? [])]
    .filter((part) => typeof part === 'string' && part.trim())
    .join(' ')
    .toLowerCase()
}

// Pure project selection so the UI and the tests share the same rules.
export function selectProjects(projects, { query = '', featured = false, limit } = {}) {
  const list = Array.isArray(projects) ? projects : []
  const q = query.trim().toLowerCase()

  // Prefer projects the API marks as featured; fall back to all projects until one is flagged.
  const hasFeatured = list.some((project) => project.isFeatured)
  const base = featured && hasFeatured ? list.filter((project) => project.isFeatured) : list
  const matched = q ? base.filter((project) => searchText(project).includes(q)) : base

  return limit ? matched.slice(0, limit) : matched
}
