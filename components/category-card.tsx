'use client';

import { Card } from '@/components/ui/card';

interface CategoryCardProps {
    title: string;
    description: string;
    gradient: string;
    bookCount?: number;
    onClick?: () => void;
}

export function CategoryCard({ title, description, gradient, bookCount = 3, onClick }: CategoryCardProps) {
    return (
        <Card
            className="overflow-hidden cursor-pointer hover:shadow-lg transition-shadow"
            onClick={onClick}
        >
            <div className={`${gradient} h-48 p-6 flex items-center justify-center relative`}>
                <h3 className="text-white text-3xl font-bold text-center z-10">
                    {title.split(' ').slice(-1)[0]}
                </h3>
                <div className="absolute inset-0 flex items-center justify-center gap-2 opacity-50">
                    {Array.from({ length: bookCount }).map((_, idx) => (
                        <div
                            key={idx}
                            className="w-20 h-32 bg-white/20 rounded transform rotate-6"
                        />
                    ))}
                </div>
            </div>
            <div className="p-4">
                <h4 className="font-semibold mb-2">{title}</h4>
                <p className="text-sm text-muted-foreground">{description}</p>
            </div>
        </Card>
    );
}
