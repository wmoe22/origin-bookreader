'use client';

import { Card } from '@/components/ui/card';
import Image from 'next/image';

interface FeaturedBookProps {
    title: string;
    author: string;
    thumbnail?: string;
    label?: string;
    gradient?: string;
    onClick?: () => void;
}

export function FeaturedBook({
    title,
    author,
    thumbnail,
    label = 'Picked for you',
    gradient = 'bg-gradient-to-r from-gray-300 to-gray-400',
    onClick
}: FeaturedBookProps) {
    return (
        <Card
            className={`overflow-hidden ${gradient} cursor-pointer hover:shadow-lg transition-shadow`}
            onClick={onClick}
        >
            <div className="flex items-center gap-6 p-6">
                <div className="w-32 h-48 bg-white rounded overflow-hidden flex-shrink-0">
                    {thumbnail ? (
                        <Image
                            src={thumbnail}
                            alt={title}
                            width={128}
                            height={192}
                            className="object-cover w-full h-full"
                        />
                    ) : (
                        <div className="w-full h-full bg-gray-200 flex items-center justify-center">
                            <span className="text-gray-400 text-xs text-center p-2">{title}</span>
                        </div>
                    )}
                </div>
                <div className="flex-1">
                    <p className="text-sm text-gray-700 mb-2">{label}</p>
                    <h2 className="text-2xl font-bold mb-2">{title}</h2>
                    <p className="text-gray-700">{author}</p>
                </div>
            </div>
        </Card>
    );
}
