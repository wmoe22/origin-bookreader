'use client';

import { AppSidebar } from '@/components/app-sidebar';
import { BookSection } from '@/components/book-section';
import { CategoryCard } from '@/components/category-card';
import { ExploreFilters, FilterState } from '@/components/explore-filters';
import { FeaturedBook } from '@/components/featured-book';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { SidebarInset, SidebarTrigger } from '@/components/ui/sidebar';
import { ChevronLeft, ChevronRight, Search } from 'lucide-react';
import { useState } from 'react';

interface Category {
    id: string;
    title: string;
    description: string;
    gradient: string;
}

export default function ExplorePage() {
    const [filters, setFilters] = useState<FilterState>({
        genres: [],
        languages: [],
        length: [0, 50],
        rating: 0,
        publishedYear: [1900, new Date().getFullYear()],
        contentType: [],
        sortBy: 'popular',
    });

    const handleFiltersChange = (newFilters: FilterState) => {
        setFilters(newFilters);
        // TODO: Fetch filtered books from API
        console.log('Filters changed:', newFilters);
    };

    const categories: Category[] = [
        {
            id: '1',
            title: 'Mind-Bending & Surreal',
            description: 'Reality-bending journeys through dreamlike worlds and existential ideas',
            gradient: 'bg-gradient-to-r from-purple-500 via-blue-500 to-cyan-500',
        },
        {
            id: '2',
            title: 'History',
            description: 'Epic past events, timeless lessons, and untold perspectives',
            gradient: 'bg-gradient-to-r from-gray-600 to-gray-800',
        },
        {
            id: '3',
            title: 'Politics and Government',
            description: 'Power, policy, and stories that shape nations',
            gradient: 'bg-gradient-to-r from-red-400 via-pink-300 to-blue-300',
        },
    ];

    const philosophyBooks = [
        { id: '1', title: 'The circle of karma', author: 'Ali abubakar', color: 'bg-red-900' },
        { id: '2', title: 'New Atlantis', author: 'Francis Bacon', color: 'bg-teal-700' },
        { id: '3', title: 'Beyond Gods, Within You: Kill...', author: 'J. R. Trejo', color: 'bg-gray-800' },
        { id: '4', title: 'An Atlas for Imaginary Minds', author: 'Adam O', color: 'bg-blue-900' },
        { id: '5', title: 'The Marriage of Heaven and Hell', author: 'William Blake', color: 'bg-orange-800' },
    ];

    const otherBooks = [
        { id: '1', title: 'Lab Books', color: 'bg-yellow-700' },
        { id: '2', title: 'The Crown', color: 'bg-gray-700' },
        { id: '3', title: 'Book Title', color: 'bg-blue-400' },
        { id: '4', title: 'Crocodile', color: 'bg-orange-600' },
    ];

    return (
        <>
            <AppSidebar />
            <SidebarInset>
                <header className="border-b px-6 py-4 flex items-center gap-2">
                    <SidebarTrigger />
                    <div className="flex items-center gap-4 flex-1">
                        <h1 className="text-lg font-semibold">Explore books and feeds</h1>
                        <div className="ml-auto flex items-center gap-4">
                            <ExploreFilters onFiltersChange={handleFiltersChange} />
                            <Button variant="outline" size="sm">
                                EN
                            </Button>
                            <div className="relative w-64">
                                <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                                <Input placeholder="Search" className="pl-9" />
                            </div>
                        </div>
                    </div>
                </header>

                <div className="flex-1 overflow-auto p-6">
                    <FeaturedBook
                        title="Exploring Sociolinguistics"
                        author="Sitara Nambeesan"
                        label="Picked for you"
                    />

                    <div className="flex items-center justify-end gap-2 mb-6">
                        <Button size="icon" variant="outline">
                            <ChevronLeft className="h-4 w-4" />
                        </Button>
                        <Button size="icon" variant="outline">
                            <ChevronRight className="h-4 w-4" />
                        </Button>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 mb-12">
                        {categories.map((category) => (
                            <CategoryCard
                                key={category.id}
                                title={category.title}
                                description={category.description}
                                gradient={category.gradient}
                            />
                        ))}
                    </div>

                    <div className="space-y-8">
                        <BookSection
                            title="Philosophy"
                            books={philosophyBooks}
                        />

                        <BookSection
                            title="Other"
                            books={otherBooks}
                        />
                    </div>
                </div>
            </SidebarInset>
        </>
    );
}
