'use client';

import { AppSidebar } from '@/components/app-sidebar';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { SidebarInset, SidebarTrigger } from '@/components/ui/sidebar';
import { Switch } from '@/components/ui/switch';
import { UpgradeToUltraDialog } from '@/components/upgrade-to-ultra-dialog';
import { Clock, Sparkles } from 'lucide-react';
import { useEffect, useState } from 'react';
import { toast } from 'sonner';

interface UserData {
    id: string;
    name: string;
    email: string;
    plan: string;
    credits: number;
    notificationsEnabled: boolean;
    autoImportEnabled: boolean;
    referralCode: string;
}

export default function AccountPage() {
    const [user, setUser] = useState<UserData | null>(null);
    const [loading, setLoading] = useState(true);
    const [saving, setSaving] = useState(false);
    const [upgradeOpen, setUpgradeOpen] = useState(false);

    useEffect(() => {
        fetchUserData();
    }, []);

    const fetchUserData = async () => {
        try {
            const response = await fetch('/api/user/profile');
            if (!response.ok) throw new Error('Failed to fetch user');
            const data = await response.json();
            setUser(data);
        } catch (error) {
            console.error('Error fetching user:', error);
            toast.error('Failed to load account data');
        } finally {
            setLoading(false);
        }
    };

    const handleSave = async () => {
        if (!user) return;
        setSaving(true);
        try {
            const response = await fetch('/api/user/profile', {
                method: 'PATCH',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    name: user.name,
                    notificationsEnabled: user.notificationsEnabled,
                    autoImportEnabled: user.autoImportEnabled,
                })
            });
            if (!response.ok) throw new Error('Failed to save');
            toast.success('Settings saved');
        } catch (error) {
            toast.error('Failed to save settings');
        } finally {
            setSaving(false);
        }
    };

    const formatCredits = (credits: number) => {
        const hours = Math.floor(credits / 60);
        const mins = credits % 60;
        return `${hours}h ${mins}m`;
    };

    if (loading) {
        return (
            <>
                <AppSidebar />
                <SidebarInset>
                    <div className="flex items-center justify-center h-full">
                        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
                    </div>
                </SidebarInset>
            </>
        );
    }

    return (
        <>
            <AppSidebar />
            <SidebarInset>
                <header className="border-b px-6 py-4 flex items-center gap-2">
                    <SidebarTrigger />
                    <h1 className="text-lg font-semibold">Account Settings</h1>
                </header>

                <div className="flex-1 overflow-auto p-6 max-w-4xl">
                    <section className="mb-12">
                        <div className="flex items-center justify-between mb-6">
                            <div>
                                <h2 className="text-2xl font-bold mb-2">Plan</h2>
                                <p className="text-muted-foreground">Current plan</p>
                                <p className="text-xl font-semibold mt-1">{user?.plan || 'Free'} plan</p>
                            </div>
                            <Button variant="outline">Manage billing</Button>
                        </div>

                        <Card className="bg-black text-white p-8">
                            <div className="text-center">
                                <div className="inline-block px-3 py-1 bg-white/20 rounded-full text-xs font-semibold mb-4">
                                    {user?.plan || 'FREE'}
                                </div>
                                <div className="flex items-center justify-center gap-2 mb-2">
                                    <Clock className="h-8 w-8" />
                                    <h3 className="text-4xl font-bold">{formatCredits(user?.credits || 0)}</h3>
                                </div>
                                <p className="text-gray-300 mb-8">Hours of listening remaining</p>
                                <div className="border-t border-white/20 pt-4">
                                    <p className="text-sm text-gray-400">Credits refresh monthly</p>
                                </div>
                            </div>
                        </Card>

                        <div className="flex gap-4 justify-center mt-6">
                            <Button className="gap-2" onClick={() => setUpgradeOpen(true)}>
                                <Sparkles className="h-4 w-4" />
                                Upgrade to Ultra
                            </Button>
                            <Button variant="outline" className="gap-2" onClick={() => setUpgradeOpen(true)}>
                                <Clock className="h-4 w-4" />
                                Get more hours
                            </Button>
                        </div>
                    </section>

                    <section>
                        <h2 className="text-2xl font-bold mb-6">Account details</h2>
                        <div className="space-y-6">
                            <div>
                                <Label htmlFor="name">Name</Label>
                                <Input
                                    id="name"
                                    value={user?.name || ''}
                                    onChange={(e) => setUser(prev => prev ? { ...prev, name: e.target.value } : null)}
                                    className="mt-2"
                                />
                            </div>
                            <div>
                                <Label htmlFor="email">Email</Label>
                                <Input
                                    id="email"
                                    type="email"
                                    value={user?.email || ''}
                                    disabled
                                    className="mt-2"
                                />
                            </div>
                            <div>
                                <Label htmlFor="referral">Your Referral Code</Label>
                                <Input
                                    id="referral"
                                    value={user?.referralCode || ''}
                                    disabled
                                    className="mt-2"
                                />
                            </div>
                            <div className="flex items-center justify-between">
                                <div>
                                    <Label>Notifications</Label>
                                    <p className="text-sm text-muted-foreground">Receive email notifications</p>
                                </div>
                                <Switch
                                    checked={user?.notificationsEnabled || false}
                                    onCheckedChange={(checked) => setUser(prev => prev ? { ...prev, notificationsEnabled: checked } : null)}
                                />
                            </div>
                            <div className="flex items-center justify-between">
                                <div>
                                    <Label>Auto Import</Label>
                                    <p className="text-sm text-muted-foreground">Automatically import uploaded files</p>
                                </div>
                                <Switch
                                    checked={user?.autoImportEnabled || false}
                                    onCheckedChange={(checked) => setUser(prev => prev ? { ...prev, autoImportEnabled: checked } : null)}
                                />
                            </div>
                            <div className="flex gap-4">
                                <Button onClick={handleSave} disabled={saving}>
                                    {saving ? 'Saving...' : 'Save changes'}
                                </Button>
                            </div>
                        </div>
                    </section>

                    <section className="mt-12 pt-8 border-t">
                        <h3 className="text-xl font-semibold mb-4 text-destructive">Danger zone</h3>
                        <div className="space-y-4">
                            <div className="flex items-center justify-between p-4 border border-destructive/20 rounded-lg">
                                <div>
                                    <p className="font-medium">Delete account</p>
                                    <p className="text-sm text-muted-foreground">
                                        Permanently delete your account and all associated data
                                    </p>
                                </div>
                                <Button variant="destructive">Delete account</Button>
                            </div>
                        </div>
                    </section>
                </div>

                <UpgradeToUltraDialog open={upgradeOpen} onOpenChange={setUpgradeOpen} />
            </SidebarInset>
        </>
    );
}
