export type EvidenceSource = 'user' | 'device' | 'vision-model' | 'inferred'
export type ConfidenceBand = 'low' | 'medium' | 'high'
export type Outcome = 'improvement' | 'decline' | 'no-change' | 'insufficient-evidence'

export interface Plant { id: string; ownerId: string; name: string; species: string; health: number; tone: 'lime' | 'coral' | 'blue'; status: string; next: string; location?: string; baselineScanId?: string; createdAt: string }
export interface EnvironmentalValue<T = string | number> { value: T | null; source: EvidenceSource; recordedAt: string; unit?: string; confidence?: number }
export interface ScanContext { lastWatered: string; light: string; soil: string; drainage: string; location: string; recentChanges: string; humidity?: number | null; temperature?: number | null; source?: EvidenceSource }
export interface ImageMetrics { brightness: number; contrast: number; sharpness: number; greenRatio: number; yellowRatio: number; brownRatio: number; darkSpotRatio: number; width: number; height: number }
export interface ScanImageInput { id: string; area: 'overview' | 'leaf-top' | 'leaf-underside' | 'stem' | 'soil'; dataUrl: string; mimeType: 'image/jpeg' | 'image/png' | 'image/webp'; size: number; metrics: ImageMetrics; warnings: string[]; warningOverride: boolean }
export interface StoredScanImage extends ScanImageInput { createdAt: string }
export interface SpeciesSuggestion { species: string; commonName: string; confidence: number; distinguishingInfo: string }
export interface Observation { id: string; name: string; detail: string; confidence: number; confidenceBand: ConfidenceBand; imageId: string; area: ScanImageInput['area']; source: 'vision-model'; modelVersion: string }
export interface PossibleCause { name: string; explanation: string; confidence: number; rank: number; supportingObservationIds: string[]; contextInfluences: string[] }
export interface CareRecommendation { id: string; title: string; reason: string; priority: number; category: 'water' | 'light' | 'soil' | 'nutrient' | 'pest' | 'disease' | 'monitoring'; cause: string; contraindications: string[]; scheduleDays?: number; version: string }
export interface DiagnosisResult { id: string; plantName: string; species: string; speciesSuggestions: SpeciesSuggestion[]; summary: string; explanation: string; confidence: number; confidenceBand: ConfidenceBand; severity: 'none' | 'low' | 'moderate' | 'high'; urgency: string; observations: Observation[]; possibleCauses: PossibleCause[]; recommendations: CareRecommendation[]; contextInfluences: string[]; uncertainty: string; baselineComparison?: { baselineScanId: string; outcome: Outcome; confidence: number; explanation: string }; expertReviewRecommended: boolean; disclaimer: string; modelVersion: string; recommendationVersion: string }
export interface Scan { id: string; ownerId: string; plantId: string; parentScanId?: string; images: StoredScanImage[]; context: ScanContext; diagnosis: DiagnosisResult; confirmedSpecies: string; outcome?: Outcome; outcomeNote?: string; createdAt: string }
export interface CareAction { id: string; ownerId: string; plantId: string; scanId: string; recommendationId?: string; title: string; completedAt?: string; outcome?: Outcome; note?: string; createdAt: string }
export interface Reminder { id: string; ownerId: string; plantId: string; scanId?: string; recommendationId?: string; title: string; scheduledFor: string; channel: 'in-app' | 'email' | 'none'; status: 'scheduled' | 'completed' | 'snoozed' | 'dismissed'; safetyNote: string }
export interface Feedback { id: string; ownerId: string; plantId: string; scanId: string; helpful: boolean; type: 'quality' | 'incorrect-diagnosis' | 'unexpected-outcome' | 'unsafe-suggestion'; note?: string; followUpImage?: ScanImageInput; createdAt: string }
export interface EnvironmentalReading { id: string; ownerId: string; plantId: string; kind: 'light' | 'water' | 'temperature' | 'humidity' | 'soil'; value: string | number | null; unit?: string; source: EvidenceSource; recordedAt: string }
export interface PrivacySettings { modelImprovementConsent: boolean; consentUpdatedAt?: string; notificationChannels: Array<'in-app' | 'email'> }
export interface UserData { plants: Plant[]; scans: Scan[]; careActions: CareAction[]; reminders: Reminder[]; feedback: Feedback[]; readings: EnvironmentalReading[]; privacy: PrivacySettings }
