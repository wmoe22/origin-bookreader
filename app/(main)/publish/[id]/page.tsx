'use client';

import { AppSidebar } from '@/components/app-sidebar';
import { SimpleEditor } from '@/components/tiptap-templates/simple/simple-editor';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { SidebarInset, SidebarTrigger } from '@/components/ui/sidebar';
import { useToast } from '@/hooks/use-toast';
import {
    ArrowLeft,
    CheckCircle,
    Edit3,
    GripVertical,
    Plus,
    Save,
    Trash2
} from 'lucide-react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { use, useEffect, useState } from 'react';

interface Chapter {
    id: string;
    title: string;
    content: string;
    orderIndex: number;
}

interface Book {
    id: string;
    title: string;
    content: string;
    wordCount: number;
    totalMinutes: number;
    status: string;
    chapters: Chapter[];
}

interface PublishEditorProps {
    params: Promise<{ id: string }>;
}

export default function PublishEditor({ params }: PublishEditorProps) {
    const { id } = use(params);
    const [book, setBook] = useState<Book | null>(null);
    const [loading, setLoading] = useState(true);
    const [editingChapter, setEditingChapter] = useState<string | null>(null);
    const [editedTitle, setEditedTitle] = useState('');
    const [editedContent, setEditedContent] = useState('');
    const [saving, setSaving] = useState(false);
    const { toast } = useToast();
    const router = useRouter();

    useEffect(() => {
        fetchBook();
    }, [id]);

    const fetchBook = async () => {
        try {
            const response = await fetch(`/api/books/${id}`);
            if (response.ok) {
                const bookData = await response.json();
                setBook(bookData);
            } else {
                throw new Error('Failed to fetch book');
            }
        } catch (error) {
            console.error('Error fetching book:', error);
            toast({
                title: 'Error',
                description: 'Failed to load book data',
                variant: 'destructive',
            });
        } finally {
            setLoading(false);
        }
    };

    const startEditing = (chapter: Chapter) => {
        setEditingChapter(chapter.id);
        setEditedTitle(chapter.title);
        setEditedContent(chapter.content);
    };

    const cancelEditing = () => {
        setEditingChapter(null);
        setEditedTitle('');
        setEditedContent('');
    };

    const saveChapter = async () => {
        if (!editingChapter) return;

        setSaving(true);
        try {
            const response = await fetch(`/api/books/${id}/chapters/${editingChapter}`, {
                method: 'PUT',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    title: editedTitle,
                    content: editedContent,
                }),
            });

            if (response.ok) {
                await fetchBook(); // Refresh book data
                setEditingChapter(null);
                toast({
                    title: 'Chapter saved',
                    description: 'Your changes have been saved successfully',
                });
            } else {
                throw new Error('Failed to save chapter');
            }
        } catch (error) {
            console.error('Error saving chapter:', error);
            toast({
                title: 'Save failed',
                description: 'Could not save chapter changes',
                variant: 'destructive',
            });
        } finally {
            setSaving(false);
        }
    };

    const addNewChapter = async () => {
        try {
            const response = await fetch(`/api/books/${id}/chapters`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    title: 'New Chapter',
                    content: 'Chapter content goes here...',
                    order: (book?.chapters.length || 0) + 1,
                }),
            });

            if (response.ok) {
                await fetchBook();
                toast({
                    title: 'Chapter added',
                    description: 'New chapter has been created',
                });
            } else {
                throw new Error('Failed to add chapter');
            }
        } catch (error) {
            console.error('Error adding chapter:', error);
            toast({
                title: 'Error',
                description: 'Could not add new chapter',
                variant: 'destructive',
            });
        }
    };

    const deleteChapter = async (chapterId: string) => {
        if (!confirm('Are you sure you want to delete this chapter?')) return;

        try {
            const response = await fetch(`/api/books/${id}/chapters/${chapterId}`, {
                method: 'DELETE',
            });

            if (response.ok) {
                await fetchBook();
                toast({
                    title: 'Chapter deleted',
                    description: 'Chapter has been removed',
                });
            } else {
                throw new Error('Failed to delete chapter');
            }
        } catch (error) {
            console.error('Error deleting chapter:', error);
            toast({
                title: 'Error',
                description: 'Could not delete chapter',
                variant: 'destructive',
            });
        }
    };

    const goToPublishSubmit = () => {
        router.push(`/publish/${id}/submit`);
    };

    if (loading) {
        return (
            <>
                <AppSidebar />
                <SidebarInset>
                    <div className="flex items-center justify-center h-screen">
                        <div className="text-center">
                            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary mx-auto mb-4"></div>
                            <p>Loading book...</p>
                        </div>
                    </div>
                </SidebarInset>
            </>
        );
    }

    if (!book) {
        return (
            <>
                <AppSidebar />
                <SidebarInset>
                    <div className="flex items-center justify-center h-screen">
                        <div className="text-center">
                            <p className="text-muted-foreground">Book not found</p>
                            <Link href="/library">
                                <Button variant="outline" className="mt-4">
                                    Back to Library
                                </Button>
                            </Link>
                        </div>
                    </div>
                </SidebarInset>
            </>
        );
    }

    return (
        <>
            <style jsx global>{`
                .constrained-editor {
                    height: 100% !important;
                    display: flex !important;
                    flex-direction: column !important;
                }
                .constrained-editor .simple-editor-wrapper {
                    width: 100% !important;
                    height: 100% !important;
                    overflow: hidden !important;
                    display: flex !important;
                    flex-direction: column !important;
                }
                .constrained-editor .simple-editor-content {
                    height: 100% !important;
                    max-width: none !important;
                    display: flex !important;
                    flex-direction: column !important;
                    flex: 1 !important;
                }
                .constrained-editor .simple-editor-content .tiptap.ProseMirror.simple-editor {
                    flex: 1 !important;
                    overflow-y: auto !important;
                    padding: 1rem 2rem !important;
                    height: auto !important;
                    min-height: 0 !important;
                }
            `}</style>
            <AppSidebar />
            <SidebarInset>
                <header className="border-b px-6 py-4 flex items-center justify-between">
                    <div className="flex items-center gap-4">
                        <SidebarTrigger size="icon" />
                        <Link href="/library">
                            <Button variant="ghost" size="sm">
                                <ArrowLeft className="h-4 w-4 mr-2" />
                                Back to Library
                            </Button>
                        </Link>
                        <div>
                            <h1 className="text-lg font-semibold">{book.title}</h1>
                            <div className="flex items-center gap-2 mt-1">
                                <Badge variant="secondary">Draft</Badge>
                                <span className="text-sm text-muted-foreground">
                                    {book.wordCount.toLocaleString()} words • {book.chapters.length} chapters
                                </span>
                            </div>
                        </div>
                    </div>

                    <div className="flex items-center gap-2">
                        <Button onClick={goToPublishSubmit} className="bg-black text-white hover:bg-black/90">
                            <CheckCircle className="h-4 w-4 mr-2" />
                            Prepare for Publishing
                        </Button>
                    </div>
                </header>
                <div className="flex overflow-hidden h-[calc(100vh-80px)]">
                    <div className="w-80 border-r bg-muted/30 h-full overflow-y-auto">
                        <div className="p-4">
                            <div className="flex items-center justify-between mb-4">
                                <h2 className="font-semibold">Chapters</h2>
                                <Button size="sm" onClick={addNewChapter}>
                                    <Plus className="h-4 w-4" />
                                </Button>
                            </div>

                            <div className="space-y-2">
                                {book.chapters.map((chapter) => (
                                    <Card
                                        key={chapter.id}
                                        className={`cursor-pointer transition-colors ${editingChapter === chapter.id ? 'ring-2 ring-primary' : 'hover:bg-muted/50'
                                            }`}
                                        onClick={() => startEditing(chapter)}
                                    >
                                        <CardContent className="p-3">
                                            <div className="flex items-start justify-between">
                                                <div className="flex-1">
                                                    <div className="flex items-center gap-2 mb-1">
                                                        <GripVertical className="h-3 w-3 text-muted-foreground" />
                                                        <span className="text-xs text-muted-foreground">
                                                            Chapter {chapter.orderIndex}
                                                        </span>
                                                    </div>
                                                    <h3 className="font-medium text-sm line-clamp-2">
                                                        {chapter.title}
                                                    </h3>
                                                    <p className="text-xs text-muted-foreground mt-1">
                                                        {chapter.content?.split(/\s+/).length || 0} words
                                                    </p>
                                                </div>
                                                <Button
                                                    variant="ghost"
                                                    size="sm"
                                                    onClick={(e) => {
                                                        e.stopPropagation();
                                                        deleteChapter(chapter.id);
                                                    }}
                                                >
                                                    <Trash2 className="h-3 w-3" />
                                                </Button>
                                            </div>
                                        </CardContent>
                                    </Card>
                                ))}
                            </div>
                        </div>
                    </div>

                    {/* Chapter Editor */}
                    <div className="flex-1 overflow-hidden h-full">
                        {editingChapter ? (
                            <div className="h-full flex flex-col">
                                <div className="flex items-center justify-between px-6 py-4 border-b">
                                    <div className="flex-1">
                                        <Input
                                            value={editedTitle}
                                            onChange={(e) => setEditedTitle(e.target.value)}
                                            placeholder="Enter chapter title"
                                            className="text-xl font-semibold border-none shadow-none focus-visible:ring-0 px-0"
                                        />
                                    </div>
                                    <div className="flex items-center gap-2">
                                        <Button variant="outline" onClick={cancelEditing}>
                                            Cancel
                                        </Button>
                                        <Button onClick={saveChapter} disabled={saving}>
                                            {saving ? (
                                                <>
                                                    <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white mr-2"></div>
                                                    Saving...
                                                </>
                                            ) : (
                                                <>
                                                    <Save className="h-4 w-4 mr-2" />
                                                    Save Changes
                                                </>
                                            )}
                                        </Button>
                                    </div>
                                </div>

                                <div className="flex-1 overflow-hidden">
                                    <div className="h-full w-full relative">
                                        <div className="constrained-editor">
                                            <SimpleEditor
                                                initialContent={editedContent}
                                                onContentChange={setEditedContent}
                                                editable={true}
                                            />
                                        </div>
                                    </div>
                                </div>
                            </div>
                        ) : (
                            <div className="flex items-center justify-center h-full">
                                <div className="text-center text-muted-foreground">
                                    <Edit3 className="h-12 w-12 mx-auto mb-4 opacity-50" />
                                    <p>Select a chapter to start editing</p>
                                </div>
                            </div>
                        )}
                    </div>
                </div>
            </SidebarInset>
        </>
    );
}