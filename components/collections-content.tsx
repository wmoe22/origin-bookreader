'use client';

import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import {
    DropdownMenu,
    DropdownMenuContent,
    DropdownMenuItem,
    DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { useCollectionsQuery } from '@/hooks/use-books-query';
import { useAuthStore } from '@/store/auth-store';
import axios from 'axios';
import { BookOpen, FolderPlus, MoreVertical, Pencil, Trash2 } from 'lucide-react';
import Link from 'next/link';
import { useState } from 'react';
import { toast } from 'sonner';
import { CreateCollectionDialog } from './create-collection-dialog';

interface Collection {
    id: string;
    name: string;
    type: string;
    color?: string;
    icon?: string;
    _count?: { books: number };
}

export function CollectionsContent() {
    const { user } = useAuthStore();
    const { data: collections = [], isLoading, refetch } = useCollectionsQuery(user?.id);
    const [createDialogOpen, setCreateDialogOpen] = useState(false);
    const [editingCollection, setEditingCollection] = useState<Collection | null>(null);

    const handleDelete = async (collectionId: string, collectionName: string, e: React.MouseEvent) => {
        e.preventDefault();
        e.stopPropagation();

        if (!confirm(`Delete "${collectionName}"? Books will be moved to Imports.`)) return;

        try {
            await axios.delete(`/api/collections/${collectionId}`);
            toast.success('Collection deleted', {
                description: `${collectionName} has been deleted.`,
            });
            refetch();
        } catch (error) {
            toast.error('Error', {
                description: 'Failed to delete collection',
            });
        }
    };

    const handleEdit = (collection: Collection, e: React.MouseEvent) => {
        e.preventDefault();
        e.stopPropagation();
        setEditingCollection(collection);
        setCreateDialogOpen(true);
    };

    const handleDialogClose = () => {
        setCreateDialogOpen(false);
        setEditingCollection(null);
    };

    const customCollections = collections.filter((c: Collection) => c.type === 'CUSTOM');
    const defaultCollections = collections.filter((c: Collection) => c.type !== 'CUSTOM');

    return (
        <div className="flex-1 overflow-auto">
            <div className="p-6">
                <div className="flex items-center justify-between mb-6">
                    <div>
                        <p className="text-muted-foreground">Organize your books into collections</p>
                    </div>
                    <Button onClick={() => setCreateDialogOpen(true)} className="gap-2">
                        <FolderPlus className="h-4 w-4" />
                        New Collection
                    </Button>
                </div>

                {isLoading ? (
                    <div className="flex items-center justify-center py-12">
                        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
                    </div>
                ) : (
                    <div className="space-y-8">
                        {/* Default Collections */}
                        <div>
                            <h2 className="text-xl font-semibold mb-4">Default Collections</h2>
                            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
                                {defaultCollections.map((collection: Collection) => (
                                    <Link key={collection.id} href={`/library/collections/${collection.id}`}>
                                        <Card className="p-6 hover:shadow-lg transition-shadow cursor-pointer">
                                            <div className="flex items-start justify-between mb-4">
                                                <div className="p-3 rounded-lg bg-primary/10">
                                                    <BookOpen className="h-6 w-6 text-primary" />
                                                </div>
                                            </div>
                                            <h3 className="font-semibold text-lg mb-1">{collection.name}</h3>
                                            <p className="text-sm text-muted-foreground">
                                                {collection._count?.books || 0} {collection._count?.books === 1 ? 'book' : 'books'}
                                            </p>
                                        </Card>
                                    </Link>
                                ))}
                            </div>
                        </div>

                        {/* Custom Collections */}
                        <div>
                            <h2 className="text-xl font-semibold mb-4">My Collections</h2>
                            {customCollections.length === 0 ? (
                                <Card className="p-12 text-center">
                                    <div className="flex flex-col items-center gap-4">
                                        <div className="p-4 rounded-full bg-muted">
                                            <FolderPlus className="h-8 w-8 text-muted-foreground" />
                                        </div>
                                        <div>
                                            <h3 className="font-semibold text-lg mb-1">No custom collections yet</h3>
                                            <p className="text-sm text-muted-foreground mb-4">
                                                Create collections to organize your books
                                            </p>
                                            <Button onClick={() => setCreateDialogOpen(true)} className="gap-2">
                                                <FolderPlus className="h-4 w-4" />
                                                Create Collection
                                            </Button>
                                        </div>
                                    </div>
                                </Card>
                            ) : (
                                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
                                    {customCollections.map((collection: Collection) => (
                                        <Link key={collection.id} href={`/library/collections/${collection.id}`}>
                                            <Card className="p-6 hover:shadow-lg transition-shadow group cursor-pointer">
                                                <div className="flex items-start justify-between mb-4">
                                                    <div
                                                        className="p-3 rounded-lg"
                                                        style={{
                                                            backgroundColor: collection.color
                                                                ? `${collection.color}20`
                                                                : 'hsl(var(--primary) / 0.1)',
                                                        }}
                                                    >
                                                        <BookOpen
                                                            className="h-6 w-6"
                                                            style={{ color: collection.color || 'hsl(var(--primary))' }}
                                                        />
                                                    </div>
                                                    <DropdownMenu>
                                                        <DropdownMenuTrigger asChild>
                                                            <Button
                                                                variant="ghost"
                                                                size="icon"
                                                                className="h-8 w-8 opacity-0 group-hover:opacity-100 transition-opacity"
                                                                onClick={(e) => e.preventDefault()}
                                                            >
                                                                <MoreVertical className="h-4 w-4" />
                                                            </Button>
                                                        </DropdownMenuTrigger>
                                                        <DropdownMenuContent align="end">
                                                            <DropdownMenuItem onClick={(e) => handleEdit(collection, e)}>
                                                                <Pencil className="h-4 w-4 mr-2" />
                                                                Edit
                                                            </DropdownMenuItem>
                                                            <DropdownMenuItem
                                                                onClick={(e) => handleDelete(collection.id, collection.name, e)}
                                                                className="text-destructive"
                                                            >
                                                                <Trash2 className="h-4 w-4 mr-2" />
                                                                Delete
                                                            </DropdownMenuItem>
                                                        </DropdownMenuContent>
                                                    </DropdownMenu>
                                                </div>
                                                <h3 className="font-semibold text-lg mb-1">{collection.name}</h3>
                                                <p className="text-sm text-muted-foreground">
                                                    {collection._count?.books || 0} {collection._count?.books === 1 ? 'book' : 'books'}
                                                </p>
                                            </Card>
                                        </Link>
                                    ))}
                                </div>
                            )}
                        </div>
                    </div>
                )}
            </div>

            <CreateCollectionDialog
                open={createDialogOpen}
                onOpenChange={handleDialogClose}
                collection={editingCollection}
                onSuccess={() => {
                    refetch();
                    handleDialogClose();
                }}
            />
        </div>
    );
}
