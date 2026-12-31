import PowerPlatformTraining, { PPT_META, PPT_PATH } from "@/components/site/views/PowerPlatformTraining"
import { meta } from "@/components/site/i18n"

export const metadata = meta("en", PPT_PATH, PPT_META.en.title, PPT_META.en.description)
// Zertifikatsstatus täglich neu berechnen (siehe CertCard)
export const revalidate = 86400

export default function Page() {
  return <PowerPlatformTraining lang="en" />
}
