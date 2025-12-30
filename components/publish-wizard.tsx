"use client"

import { BookDetailsStep } from "@/components/publish-steps/book-details-step"
import { DistributionStep } from "@/components/publish-steps/distribution-step"
import { PayoutsStep } from "@/components/publish-steps/payouts-step"
import { ReviewStep } from "@/components/publish-steps/review-step"
import { CheckCircle2 } from "lucide-react"
import { useState } from "react"
import { BookDetailsStepNew } from "./publish-steps/book-details-step-new"

const STEPS = [
    {
        id: 1,
        title: "Author profile",
        description: "Create your author profile."
    },
    {
        id: 2,
        title: "Book details",
        description: "Add metadata to help readers discover your book on the ElevenReader app."
    },
    {
        id: 3,
        title: "Distribution details",
        description: "Provide the necessary information to help us distribute your book to the right audience."
    },
    {
        id: 4,
        title: "Payouts and agreements",
        description: "Create or link your Stripe account to receive payments, and review all relevant agreements."
    },
    {
        id: 5,
        title: "Finalize and preview audio",
        description: "Confirm your book is ready and submit for review."
    },
]

export interface PublishFormData {
    // Author Profile Data (Step 1)
    authorProfile: {
        displayName: string
        bio?: string
        avatarUrl?: string
        websiteUrl?: string
        language: string
    }

    // Book Details (Step 2)
    book: {
        title: string
        coverUrl?: string
        subtitle?: string
        edition?: string
        series?: string
        seriesVolume?: string
        authorName: string
        selectedAuthorProfileId?: string
        publisher?: string
        description: string
        category: 'FICTION' | 'NON_FICTION'
        genres: string[]
    }

    // Distribution (Step 3)
    distribution: {
        isbn?: string
        publishDate?: Date
        targetAudience: 'CHILDREN' | 'YOUNG_ADULT' | 'ADULT' | 'ALL_AGES'
        matureContent: boolean
        language: string
        displayMode: 'AUDIO_ONLY' | 'AUDIO_TEXT_SYNC'
    }

    // Payouts & Pricing (Step 4)
    publishing: {
        payoutType: 'NONE' | 'DIRECT_SALE' | 'PER_LISTENER'
        listPrice: number
        copyrightType: 'PUBLIC_DOMAIN' | 'OWNED'
        contentGuidelinesAccepted: boolean
        termsAccepted: boolean
    }
}

interface PublishWizardProps {
    // No props needed for now - creating new books
}

export function PublishWizard() {
    const [currentStep, setCurrentStep] = useState(1)
    const [formData, setFormData] = useState<PublishFormData>({
        authorProfile: {
            displayName: "",
            bio: "",
            avatarUrl: "",
            websiteUrl: "",
            language: "en",
        },
        book: {
            title: "",
            coverUrl: "",
            subtitle: "",
            edition: "",
            series: "",
            seriesVolume: "",
            authorName: "",
            selectedAuthorProfileId: "",
            publisher: "",
            description: "",
            category: "FICTION",
            genres: [],
        },
        distribution: {
            isbn: "",
            publishDate: undefined,
            targetAudience: "ALL_AGES",
            matureContent: false,
            language: "en",
            displayMode: "AUDIO_ONLY",
        },
        publishing: {
            payoutType: "NONE",
            listPrice: 0,
            copyrightType: "OWNED",
            contentGuidelinesAccepted: false,
            termsAccepted: false,
        },
    })

    const progress = (currentStep / STEPS.length) * 100

    const updateFormData = (data: Partial<PublishFormData>) => {
        setFormData(prev => ({ ...prev, ...data }))
    }

    const nextStep = () => {
        if (currentStep < STEPS.length) {
            setCurrentStep(currentStep + 1)
        }
    }

    const prevStep = () => {
        if (currentStep > 1) {
            setCurrentStep(currentStep - 1)
        }
    }

    const renderStep = () => {
        switch (currentStep) {
            case 1:
                return <BookDetailsStep data={formData} updateData={updateFormData} onNext={nextStep} />
            case 2:
                return <BookDetailsStepNew data={formData} updateData={updateFormData} onNext={nextStep} onBack={prevStep} />
            case 3:
                return <DistributionStep data={formData} updateData={updateFormData} onNext={nextStep} onBack={prevStep} />
            case 4:
                return <PayoutsStep data={formData} updateData={updateFormData} onNext={nextStep} onBack={prevStep} />
            case 5:
                return <ReviewStep data={formData} onBack={prevStep} />
            default:
                return null
        }
    }

    return (
        <div className="grid grid-cols-4 gap-8 max-w-6xl mx-auto">
            {/* Vertical Progress Stepper */}
            <div className="col-span-1">
                <div className="sticky top-8">
                    <div className="space-y-8">
                        {STEPS.map((step, index) => (
                            <div key={step.id} className="flex items-start gap-4">
                                {/* Step Circle */}
                                <div className="flex flex-col items-center">
                                    <div
                                        className={`w-8 h-8 rounded-full flex items-center justify-center text-sm font-medium ${step.id === currentStep
                                            ? 'bg-black text-white'
                                            : step.id < currentStep
                                                ? 'bg-green-600 text-white'
                                                : 'bg-gray-200 text-gray-500'
                                            }`}
                                    >
                                        {step.id < currentStep ? (
                                            <CheckCircle2 className="h-4 w-4" />
                                        ) : (
                                            step.id
                                        )}
                                    </div>
                                    {/* Vertical Line */}
                                    {index < STEPS.length - 1 && (
                                        <div className="w-px h-16 bg-gray-200 mt-2" />
                                    )}
                                </div>

                                {/* Step Content */}
                                <div className="flex-1 pb-8">
                                    <h3
                                        className={`font-semibold text-sm mb-1 ${step.id === currentStep
                                            ? 'text-black'
                                            : step.id < currentStep
                                                ? 'text-green-600'
                                                : 'text-gray-500'
                                            }`}
                                    >
                                        {step.title}
                                    </h3>
                                    <p className="text-xs text-gray-500 leading-relaxed">
                                        {step.description}
                                    </p>
                                </div>
                            </div>
                        ))}
                    </div>
                </div>
            </div>

            {/* Form Content */}
            <div className="col-span-3">
                {renderStep()}
            </div>
        </div>
    )
}
