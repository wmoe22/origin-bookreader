'use client';

import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { useToast } from '@/hooks/use-toast';
import { FileText, Loader2, Upload, X } from 'lucide-react';
import { useRouter } from 'next/navigation';
import { useState } from 'react';

interface PublishBookDialogProps {
    open: boolean;
    onOpenChange: (open: boolean) => void;
}

export function PublishBookDialog({ open, onOpenChange }: PublishBookDialogProps) {
    const [file, setFile] = useState<File | null>(null);
    const [uploading, setUploading] = useState(false);
    const [dragActive, setDragActive] = useState(false);
    const { toast } = useToast();
    const router = useRouter();

    const handleDrag = (e: React.DragEvent) => {
        e.preventDefault();
        e.stopPropagation();
        if (e.type === 'dragenter' || e.type === 'dragover') {
            setDragActive(true);
        } else if (e.type === 'dragleave') {
            setDragActive(false);
        }
    };

    const handleDrop = (e: React.DragEvent) => {
        e.preventDefault();
        e.stopPropagation();
        setDragActive(false);

        const files = e.dataTransfer.files;
        if (files && files[0]) {
            handleFileSelect(files[0]);
        }
    };

    const handleFileSelect = (selectedFile: File) => {
        const allowedTypes = [
            'application/pdf',
            'application/epub+zip',
            'text/plain',
            'text/html',
            'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
            'application/msword'
        ];

        if (!allowedTypes.includes(selectedFile.type)) {
            toast({
                title: 'Invalid file type',
                description: 'Please upload a PDF, EPUB, TXT, HTML, or DOCX file',
                variant: 'destructive',
            });
            return;
        }

        if (selectedFile.size > 50 * 1024 * 1024) { // 50MB limit
            toast({
                title: 'File too large',
                description: 'Please upload a file smaller than 50MB',
                variant: 'destructive',
            });
            return;
        }

        setFile(selectedFile);
    };

    const handleFileInput = (e: React.ChangeEvent<HTMLInputElement>) => {
        const files = e.target.files;
        if (files && files[0]) {
            handleFileSelect(files[0]);
        }
    };

    const handleUpload = async () => {
        if (!file) return;

        setUploading(true);
        try {
            const formData = new FormData();
            formData.append('file', file);

            const response = await fetch('/api/books/publish', {
                method: 'POST',
                body: formData,
            });

            if (!response.ok) {
                throw new Error('Upload failed');
            }

            const data = await response.json();

            toast({
                title: 'Book uploaded successfully!',
                description: 'Processing your book and extracting chapters...',
            });

            // Close dialog and navigate to the publish editor
            onOpenChange(false);
            router.push(`/publish/${data.bookId}`);

        } catch (error) {
            console.error('Upload error:', error);
            toast({
                title: 'Upload failed',
                description: 'Something went wrong. Please try again.',
                variant: 'destructive',
            });
        } finally {
            setUploading(false);
        }
    };

    const removeFile = () => {
        setFile(null);
    };

    return (
        <Dialog open={open} onOpenChange={onOpenChange}>
            <DialogContent className="max-w-2xl">
                <DialogHeader>
                    <DialogTitle className="text-2xl font-bold">Upload your book</DialogTitle>
                </DialogHeader>

                <div className="space-y-6">
                    {!file ? (
                        <Card
                            className={`border-2 border-dashed transition-colors ${dragActive ? 'border-primary bg-primary/5' : 'border-muted-foreground/25'
                                }`}
                            onDragEnter={handleDrag}
                            onDragLeave={handleDrag}
                            onDragOver={handleDrag}
                            onDrop={handleDrop}
                        >
                            <CardContent className="flex flex-col items-center justify-center py-16 px-6">
                                <div className="w-24 h-24 bg-muted rounded-lg flex items-center justify-center mb-6">
                                    <Upload className="h-8 w-8 text-muted-foreground" />
                                </div>

                                <h3 className="text-lg font-semibold mb-2">Upload your manuscript</h3>
                                <p className="text-muted-foreground mb-6 text-center">
                                    epub, pdf, txt, html, or docx
                                </p>

                                <label htmlFor="file-upload">
                                    <Button variant="outline" className="cursor-pointer">
                                        Choose File
                                    </Button>
                                    <input
                                        id="file-upload"
                                        type="file"
                                        className="hidden"
                                        accept=".pdf,.epub,.txt,.html,.docx,.doc"
                                        onChange={handleFileInput}
                                    />
                                </label>

                                <p className="text-xs text-muted-foreground mt-4">
                                    Or drag and drop your file here
                                </p>
                            </CardContent>
                        </Card>
                    ) : (
                        <Card>
                            <CardContent className="p-6">
                                <div className="flex items-center justify-between">
                                    <div className="flex items-center gap-3">
                                        <div className="w-10 h-10 bg-primary/10 rounded-lg flex items-center justify-center">
                                            <FileText className="h-5 w-5 text-primary" />
                                        </div>
                                        <div>
                                            <p className="font-medium">{file.name}</p>
                                            <p className="text-sm text-muted-foreground">
                                                {(file.size / 1024 / 1024).toFixed(2)} MB
                                            </p>
                                        </div>
                                    </div>
                                    <Button
                                        variant="ghost"
                                        size="sm"
                                        onClick={removeFile}
                                        disabled={uploading}
                                    >
                                        <X className="h-4 w-4" />
                                    </Button>
                                </div>
                            </CardContent>
                        </Card>
                    )}

                    <div className="flex justify-end">
                        <Button
                            onClick={handleUpload}
                            disabled={!file || uploading}
                            className="bg-black text-white hover:bg-black/90 px-8"
                        >
                            {uploading ? (
                                <>
                                    <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                                    Processing...
                                </>
                            ) : (
                                'Preview and review your book'
                            )}
                        </Button>
                    </div>
                </div>
            </DialogContent>
        </Dialog>
    );
}