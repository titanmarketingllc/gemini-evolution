import { retiredLegacyEndpoint } from '@/lib/legacy-containment'

// This pre-release template endpoint is intentionally inactive. The supported
// artist experience uses the official release links and static authorized excerpt.
export async function POST() {
  return retiredLegacyEndpoint()
}
