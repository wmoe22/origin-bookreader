import { Button } from "@/components/ui/button";
import { ALL_MODEL_DETAILS, LanguageEntry } from "@/constants/models";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { Dispatch, SetStateAction, useRef } from "react";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "./ui/dialog";

interface currentModelDetails {
    description: string;
    languages: LanguageEntry[];
}

interface Props {
    currentLanguages: LanguageEntry[];
    currentModelDescription: string;
    currentModelDetails: currentModelDetails;
    selectedLanguageModel: string;
    showLanguageDialog: boolean;
    setSelectedLanguageModel: Dispatch<SetStateAction<string>>;
    setShowLanguageDialog: Dispatch<SetStateAction<boolean>>;
}

const ModelsNLanguages = ({
    selectedLanguageModel,
    currentModelDescription,
    currentLanguages,
    currentModelDetails,
    showLanguageDialog,
    setShowLanguageDialog,
    setSelectedLanguageModel,
}: Props) => {
    const scrollContainerRef = useRef<HTMLDivElement>(null);

    const scrollLeft = () => {
        if (scrollContainerRef.current) {
            scrollContainerRef.current.scrollBy({ left: -150, behavior: "smooth" });
        }
    };

    const scrollRight = () => {
        if (scrollContainerRef.current) {
            scrollContainerRef.current.scrollBy({ left: 150, behavior: "smooth" });
        }
    };

    return (
        <div>
            <Dialog open={showLanguageDialog} onOpenChange={setShowLanguageDialog}>
                <DialogContent className="sm:max-w-xl max-h-[90vh] overflow-y-auto overflow-x-hidden">
                    <DialogHeader>
                        <DialogTitle className="break-words">Supported Voice Intelligence Languages</DialogTitle>
                        <DialogDescription className="break-words">
                            Select a transcription model to view its supported languages and recommended use cases.
                        </DialogDescription>
                    </DialogHeader>

                    {/* Chevron Controls - Fully contained */}
                    <div className="flex items-center gap-2 w-full overflow-hidden border-b border-zinc-700 pb-2">
                        <Button
                            size="icon"
                            variant="outline"
                            className="rounded-full h-8 w-8 flex-shrink-0"
                            onClick={scrollLeft}
                            aria-label="Scroll left"
                        >
                            <ChevronLeft className="h-4 w-4" />
                        </Button>

                        {/* Scrollable Button Row */}
                        <div
                            ref={scrollContainerRef}
                            className="flex gap-2 overflow-x-auto scrollbar-hide flex-1 min-w-0"
                        >
                            {Object.keys(ALL_MODEL_DETAILS).map((modelName) => (
                                <Button
                                    key={modelName}
                                    size="sm"
                                    variant={selectedLanguageModel === modelName ? "default" : "secondary"}
                                    onClick={() => setSelectedLanguageModel(modelName)}
                                    className="text-xs flex-shrink-0 whitespace-nowrap"
                                >
                                    {modelName}
                                </Button>
                            ))}
                        </div>

                        <Button
                            size="icon"
                            variant="outline"
                            className="rounded-full h-8 w-8 flex-shrink-0"
                            onClick={scrollRight}
                            aria-label="Scroll right"
                        >
                            <ChevronRight className="h-4 w-4" />
                        </Button>
                    </div>

                    {/* Model Description - Properly wrapped */}
                    {currentModelDetails && (
                        <div className="py-2 px-3 rounded-md bg-zinc-800 border border-zinc-700 w-full overflow-hidden">
                            <p className="text-sm font-semibold text-white mb-1 break-words">
                                {selectedLanguageModel}
                            </p>
                            <p className="text-xs text-zinc-400 break-words whitespace-normal overflow-wrap-anywhere">
                                {currentModelDescription}
                            </p>
                        </div>
                    )}

                    {/* Total Languages */}
                    <p className="text-sm font-medium text-white pt-2 break-words">
                        Total Languages: {currentLanguages.length}
                    </p>

                    {/* Language List - Properly wrapped */}
                    <div className="space-y-4 pt-2 w-full">
                        {currentLanguages.map((lang) => (
                            <div key={lang.name} className="border-b border-zinc-700 pb-2 last:border-b-0 w-full overflow-hidden">
                                <p className="font-semibold text-sm text-white break-words">{lang.name}</p>
                                {lang.description && (
                                    <p className="text-xs text-zinc-400 mt-1 break-words whitespace-normal overflow-wrap-anywhere">
                                        {lang.description}
                                    </p>
                                )}
                                <p className="text-xs text-zinc-300 mt-1 break-words overflow-wrap-anywhere">
                                    Codes: {lang.codes.join(", ")}
                                </p>
                            </div>
                        ))}
                    </div>
                </DialogContent>
            </Dialog>
        </div>
    );
};

export default ModelsNLanguages;