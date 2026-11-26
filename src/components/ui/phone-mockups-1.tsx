import React from 'react'
import { PhoneCarousel, type ImageItem, type PhonePreviewItem } from '@/components/ui/phone-mockups-1-utils/phone-carousel'

export type { ImageItem, PhonePreviewItem }

export default function PhoneMockupBasic({ items = [] }: { items?: PhonePreviewItem[] }) {
  return <PhoneCarousel items={items} />
}
