'use client';

import { Button } from '@/components/ui/button';
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogFooter,
    DialogHeader,
    DialogTitle,
} from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import axios from 'axios';
import { useEffect, useState } from 'react';
import { toast } from 'sonner';

interface Collection {
    id: string;
    name: string;
    color?: string;
    icon?: string;
}

interface CreateCollectionDialogProps {
    open: boolean;
    onOpenChange: (open: boolean) => void;
    collection?: Collection | null;
    onSuccess: () => void;
}

const PRESET_COLORS = [
    '#ef4444', // red
    '#f97316', // orange
    '#f59e0b', // amber
    '#eab308', // yellow
    '#84cc16', // lime
    '#22c55e', // green
    '#10b981', // emerald
    '#14b8a6', // teal
    '#06b6d4', // cyan
    '#0ea5e9', // sky
    '#3b82f6', // blue
    '#6366f1', // indigo
    '#8b5cf6', // violet
    '#a855f7', // purple
    '#d946ef', // fuchsia
    '#ec4899', // pink
];

export function CreateCollectionDialog({
    open,
    onOpenChange,
    collection,
    onSuccess,
}: CreateCollectionDialogProps) {
    const [name, setName] = useState('');
    const [selectedColor, setSelectedColor] = useState(PRESET_COLORS[0]);
    const [loading, setLoading] = useState(false);

    useEffect(() => {
        if (collection) {
            setName(collection.name);
            setSelectedColor(collection.color || PRESET_COLORS[0]);
        } else {
            setName('');
            setSelectedColor(PRESET_COLORS[0]);
        }
    }, [collection, open]);

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!name.trim()) return;

        setLoading(true);
        try {
            if (collection) {
                // Update existing collection
                await axios.patch(`/api/collections/${collection.id}`, {
                    name: name.trim(),
                    color: selectedColor,
                });
                toast.success('Collection updated', {
                    description: `${name} has been updated.`,
                });
            } else {
                // Create new collection
                await axios.post('/api/collections', {
                    name: name.trim(),
                    color: selectedColor,
                });
                toast.success('Collection created', {
                    description: `${name} has been created.`,
                });
            }
            onSuccess();
        } catch (error) {
            toast.error('Error', {
                description: collection ? 'Failed to update collection' : 'Failed to create collection',
            });
        } finally {
            setLoading(false);
        }
    };

    return (
        <Dialog open={open} onOpenChange={onOpenChange}>
            <DialogContent>
                <DialogHeader>
                    <DialogTitle>{collection ? 'Edit Collection' : 'Create Collection'}</DialogTitle>
                    <DialogDescription>
                        {collection
                            ? 'Update your collection details'
                            : 'Create a new collection to organize your books'}
                    </DialogDescription>
                </DialogHeader>
                <form onSubmit={handleSubmit}>
                    <div className="space-y-4 py-4">
                        <div className="space-y-2">
                            <Label htmlFor="name">Collection Name</Label>
                            <Input
                                id="name"
                                placeholder="e.g. Science Fiction, Work Books, Favorites"
                                value={name}
                                onChange={(e) => setName(e.target.value)}
                                required
                            />
                        </div>
                        <div className="space-y-2">
                            <Label>Color</Label>
                            <div className="grid grid-cols-8 gap-2">
                                {PRESET_COLORS.map((color) => (
                                    <button
                                        key={color}
                                        type="button"
                                        className={`h-10 w-10 rounded-lg transition-all ${selectedColor === color
                                            ? 'ring-2 ring-offset-2 ring-primary scale-110'
                                            : 'hover:scale-105'
                                            }`}
                                        style={{ backgroundColor: color }}
                                        onClick={() => setSelectedColor(color)}
                                    />
                                ))}
                            </div>
                        </div>
                    </div>
                    <DialogFooter>
                        <Button type="button" variant="outline" onClick={() => onOpenChange(false)}>
                            Cancel
                        </Button>
                        <Button type="submit" disabled={loading || !name.trim()}>
                            {loading ? 'Saving...' : collection ? 'Update' : 'Create'}
                        </Button>
                    </DialogFooter>
                </form>
            </DialogContent>
        </Dialog>
    );
}
