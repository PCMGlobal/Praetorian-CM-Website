import { createClient } from '@sanity/client'

export const client = createClient({
  projectId: 'ke8lgl8i',
  dataset: 'production',
  useCdn: false,
  apiVersion: '2024-01-01'
})

// The site reads the public production dataset without a token. Do not add an API token
// here: this repository is public, and any token reachable from the site can be harvested.
