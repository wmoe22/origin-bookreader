'use client';

import { Button } from '@/components/ui/button';
import { Checkbox } from '@/components/ui/checkbox';
import { Label } from '@/components/ui/label';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Separator } from '@/components/ui/separator';
import { Sheet, SheetContent, SheetHeader, SheetTitle, SheetTrigger } from '@/components/ui/sheet';
import { Slider } from '@/components/ui/slider';
import { Filter } from 'lucide-react';
import { useState } from 'react';

interface ExploreFiltersProps {
    onFiltersChange?: (filters: FilterState) => void;
}

export interface FilterState {
    genres: string[];
    languages: string[];
    length: [number, number];
    rating: number;
    publishedYear: [number, number];
    contentType: string[];
    sortBy: string;
}

const GENRES = [
    'Fiction',
    'Non-Fiction',
    'Science Fiction',
    'Fantasy',
    'Mystery',
    'Thriller',
    'Romance',
    'Horror',
    'Biography',
    'History',
    'Self-Help',
    'Business',
    'Philosophy',
    'Poetry',
    'Drama',
    'Adventure',
    'Crime',
    'Humor',
];

const LANGUAGES = [
    'English',
    'Spanish',
    'French',
    'German',
    'Italian',
    'Portuguese',
    'Chinese',
    'Japanese',
];

const CONTENT_TYPES = [
    'Audio Only',
    'Audio + Text',
    'Free',
    'Premium',
];

const SORT_OPTIONS = [
    { value: 'popular', label: 'Most Popular' },
    { value: 'recent', label: 'Recently Added' },
    { value: 'rating', label: 'Highest Rated' },
    { value: 'title', label: 'Title A-Z' },
    { value: 'length-short', label: 'Shortest First' },
    { value: 'length-long', label: 'Longest First' },
];

export function ExploreFilters({ onFiltersChange }: ExploreFiltersProps) {
    const [filters, setFilters] = useState<FilterState>({
        genres: [],
        languages: [],
        length: [0, 50], // hours
        rating: 0,
        publishedYear: [1900, new Date().getFullYear()],
        contentType: [],
        sortBy: 'popular',
    });

    const [open, setOpen] = useState(false);

    const handleGenreToggle = (genre: string) => {
        const newGenres = filters.genres.includes(genre)
            ? filters.genres.filter((g) => g !== genre)
            : [...filters.genres, genre];

        const newFilters = { ...filters, genres: newGenres };
        setFilters(newFilters);
        onFiltersChange?.(newFilters);
    };

    const handleLanguageToggle = (language: string) => {
        const newLanguages = filters.languages.includes(language)
            ? filters.languages.filter((l) => l !== language)
            : [...filters.languages, language];

        const newFilters = { ...filters, languages: newLanguages };
        setFilters(newFilters);
        onFiltersChange?.(newFilters);
    };

    const handleContentTypeToggle = (type: string) => {
        const newTypes = filters.contentType.includes(type)
            ? filters.contentType.filter((t) => t !== type)
            : [...filters.contentType, type];

        const newFilters = { ...filters, contentType: newTypes };
        setFilters(newFilters);
        onFiltersChange?.(newFilters);
    };

    const handleLengthChange = (value: number[]) => {
        const newFilters = { ...filters, length: [value[0], value[1]] as [number, number] };
        setFilters(newFilters);
        onFiltersChange?.(newFilters);
    };

    const handleRatingChange = (value: number[]) => {
        const newFilters = { ...filters, rating: value[0] };
        setFilters(newFilters);
        onFiltersChange?.(newFilters);
    };

    const handleYearChange = (value: number[]) => {
        const newFilters = { ...filters, publishedYear: [value[0], value[1]] as [number, number] };
        setFilters(newFilters);
        onFiltersChange?.(newFilters);
    };

    const handleSortChange = (sortBy: string) => {
        const newFilters = { ...filters, sortBy };
        setFilters(newFilters);
        onFiltersChange?.(newFilters);
    };

    const clearFilters = () => {
        const newFilters: FilterState = {
            genres: [],
            languages: [],
            length: [0, 50],
            rating: 0,
            publishedYear: [1900, new Date().getFullYear()],
            contentType: [],
            sortBy: 'popular',
        };
        setFilters(newFilters);
        onFiltersChange?.(newFilters);
    };

    const activeFiltersCount =
        filters.genres.length +
        filters.languages.length +
        filters.contentType.length +
        (filters.rating > 0 ? 1 : 0) +
        (filters.length[0] > 0 || filters.length[1] < 50 ? 1 : 0);

    return (
        <Sheet open={open} onOpenChange={setOpen}>
            <SheetTrigger asChild >
                <Button variant="outline" className="gap-2">
                    <Filter className="h-4 w-4" />
                    Filters
                    {activeFiltersCount > 0 && (
                        <span className="ml-1 rounded-full bg-primary px-2 py-0.5 text-xs text-primary-foreground">
                            {activeFiltersCount}
                        </span>
                    )}
                </Button>
            </SheetTrigger>
            <SheetContent side="right" className="w-80 p-0">
                <SheetHeader className="p-6 pb-4">
                    <div className="flex items-center justify-between">
                        <SheetTitle>Filters</SheetTitle>
                        {activeFiltersCount > 0 && (
                            <Button variant="ghost" size="sm" onClick={clearFilters}>
                                Clear all
                            </Button>
                        )}
                    </div>
                </SheetHeader>

                <ScrollArea className="h-[calc(100vh-80px)]">
                    <div className="px-6 space-y-6 pb-6">
                        {/* Sort By */}
                        <div>
                            <Label className="text-sm font-semibold mb-3 block">Sort By</Label>
                            <div className="space-y-2">
                                {SORT_OPTIONS.map((option) => (
                                    <div key={option.value} className="flex items-center">
                                        <Checkbox
                                            id={`sort-${option.value}`}
                                            checked={filters.sortBy === option.value}
                                            onCheckedChange={() => handleSortChange(option.value)}
                                        />
                                        <label
                                            htmlFor={`sort-${option.value}`}
                                            className="ml-2 text-sm cursor-pointer"
                                        >
                                            {option.label}
                                        </label>
                                    </div>
                                ))}
                            </div>
                        </div>

                        <Separator />

                        {/* Genres */}
                        <div>
                            <Label className="text-sm font-semibold mb-3 block">Genre</Label>
                            <div className="space-y-2 max-h-48 overflow-y-auto">
                                {GENRES.map((genre) => (
                                    <div key={genre} className="flex items-center">
                                        <Checkbox
                                            id={`genre-${genre}`}
                                            checked={filters.genres.includes(genre)}
                                            onCheckedChange={() => handleGenreToggle(genre)}
                                        />
                                        <label
                                            htmlFor={`genre-${genre}`}
                                            className="ml-2 text-sm cursor-pointer"
                                        >
                                            {genre}
                                        </label>
                                    </div>
                                ))}
                            </div>
                        </div>

                        <Separator />

                        {/* Length */}
                        <div>
                            <Label className="text-sm font-semibold mb-3 block">
                                Length: {filters.length[0]}h - {filters.length[1] === 50 ? '50+' : filters.length[1]}h
                            </Label>
                            <Slider
                                min={0}
                                max={50}
                                step={1}
                                value={filters.length}
                                onValueChange={handleLengthChange}
                                className="mt-2"
                            />
                        </div>

                        <Separator />

                        {/* Rating */}
                        <div>
                            <Label className="text-sm font-semibold mb-3 block">
                                Minimum Rating: {filters.rating > 0 ? `${filters.rating}+ ⭐` : 'Any'}
                            </Label>
                            <Slider
                                min={0}
                                max={5}
                                step={0.5}
                                value={[filters.rating]}
                                onValueChange={handleRatingChange}
                                className="mt-2"
                            />
                        </div>

                        <Separator />

                        {/* Languages */}
                        <div>
                            <Label className="text-sm font-semibold mb-3 block">Language</Label>
                            <div className="space-y-2">
                                {LANGUAGES.map((language) => (
                                    <div key={language} className="flex items-center">
                                        <Checkbox
                                            id={`language-${language}`}
                                            checked={filters.languages.includes(language)}
                                            onCheckedChange={() => handleLanguageToggle(language)}
                                        />
                                        <label
                                            htmlFor={`language-${language}`}
                                            className="ml-2 text-sm cursor-pointer"
                                        >
                                            {language}
                                        </label>
                                    </div>
                                ))}
                            </div>
                        </div>

                        <Separator />

                        {/* Published Year */}
                        <div>
                            <Label className="text-sm font-semibold mb-3 block">
                                Published: {filters.publishedYear[0]} - {filters.publishedYear[1]}
                            </Label>
                            <Slider
                                min={1900}
                                max={new Date().getFullYear()}
                                step={1}
                                value={filters.publishedYear}
                                onValueChange={handleYearChange}
                                className="mt-2"
                            />
                        </div>

                        <Separator />

                        {/* Content Type */}
                        <div>
                            <Label className="text-sm font-semibold mb-3 block">Content Type</Label>
                            <div className="space-y-2">
                                {CONTENT_TYPES.map((type) => (
                                    <div key={type} className="flex items-center">
                                        <Checkbox
                                            id={`type-${type}`}
                                            checked={filters.contentType.includes(type)}
                                            onCheckedChange={() => handleContentTypeToggle(type)}
                                        />
                                        <label
                                            htmlFor={`type-${type}`}
                                            className="ml-2 text-sm cursor-pointer"
                                        >
                                            {type}
                                        </label>
                                    </div>
                                ))}
                            </div>
                        </div>
                    </div>
                </ScrollArea>
            </SheetContent>
        </Sheet>
    );
}
