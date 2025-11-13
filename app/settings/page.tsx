"use client"

import { PurchaseButton } from "@/components/purchase-button"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Separator } from "@/components/ui/separator"
import { Switch } from "@/components/ui/switch"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { useAuthStore } from "@/store/auth-store"
import { Bell, Coins, CreditCard, Plus, Settings, TrendingUp } from "lucide-react"
import { useEffect, useState } from "react"

interface CreditStats {
    currentCredits: number
    totalUsed: number
    totalPurchased: number
}

interface CreditTransaction {
    id: string
    type: string
    amount: number
    description: string
    createdAt: string
}

export default function SettingsPage() {
    const { user } = useAuthStore()
    const [creditStats, setCreditStats] = useState<CreditStats | null>(null)
    const [recentTransactions, setRecentTransactions] = useState<CreditTransaction[]>([])
    const [loading, setLoading] = useState(true)

    useEffect(() => {
        if (user) {
            fetchCreditData()
        }
    }, [user])

    const fetchCreditData = async () => {
        try {
            const [statsResponse, historyResponse] = await Promise.all([
                fetch('/api/credits/stats'),
                fetch('/api/credits/history?limit=5')
            ])

            if (statsResponse.ok) {
                const statsData = await statsResponse.json()
                setCreditStats(statsData)
            }

            if (historyResponse.ok) {
                const historyData = await historyResponse.json()
                setRecentTransactions(historyData.transactions)
            }
        } catch (error) {
            console.error('Failed to fetch credit data:', error)
        } finally {
            setLoading(false)
        }
    }

    const getTransactionIcon = (type: string) => {
        switch (type) {
            case 'TEXT_TO_SPEECH':
                return '🔊'
            case 'SPEECH_TO_TEXT':
                return '📝'
            case 'BOOK_UPLOAD':
                return '📚'
            case 'PURCHASE':
                return '💳'
            default:
                return '💰'
        }
    }

    return (
        <div className="container mx-auto p-4 space-y-4">
            <div>
                <h1 className="text-3xl font-bold">Settings</h1>
                <p className="text-muted-foreground">
                    Manage your account settings and preferences.
                </p>
            </div>

            <Separator />

            <Tabs defaultValue="general" className=" ">
                <TabsList className="grid w-full grid-cols-4">
                    <TabsTrigger value="general" className="flex items-center gap-2">
                        <Settings className="size-4" />
                        General
                    </TabsTrigger>
                    <TabsTrigger value="credits" className="flex items-center gap-2">
                        <Coins className="size-4" />
                        Credits
                    </TabsTrigger>
                    <TabsTrigger value="billing" className="flex items-center gap-2">
                        <CreditCard className="size-4" />
                        Billing
                    </TabsTrigger>
                    <TabsTrigger value="notifications" className="flex items-center gap-2">
                        <Bell className="size-4" />
                        Notifications
                    </TabsTrigger>
                </TabsList>

                {/* General Settings Tab */}
                <TabsContent value="general" className="space-y-4">
                    <Card>
                        <CardHeader>
                            <CardTitle>Profile</CardTitle>
                            <CardDescription>
                                Update your profile information and preferences.
                            </CardDescription>
                        </CardHeader>
                        <CardContent className="space-y-4">
                            <div className="grid grid-cols-2 gap-4">
                                <div className="space-y-2">
                                    <Label htmlFor="firstName">First Name</Label>
                                    <Input id="firstName" placeholder="Enter your first name" />
                                </div>
                                <div className="space-y-2">
                                    <Label htmlFor="lastName">Last Name</Label>
                                    <Input id="lastName" placeholder="Enter your last name" />
                                </div>
                            </div>
                            <div className="space-y-2">
                                <Label htmlFor="email">Email</Label>
                                <Input id="email" type="email" placeholder="Enter your email" />
                            </div>
                        </CardContent>
                    </Card>

                    <Card>
                        <CardHeader>
                            <CardTitle>Audio Preferences</CardTitle>
                            <CardDescription>
                                Configure your text-to-speech and audio settings.
                            </CardDescription>
                        </CardHeader>
                        <CardContent className="space-y-4">
                            <div className="space-y-4">
                                <Label htmlFor="voice">Default Voice</Label>
                                <Select>
                                    <SelectTrigger>
                                        <SelectValue placeholder="Select a voice" />
                                    </SelectTrigger>
                                    <SelectContent>
                                        <SelectItem value="nova">Nova</SelectItem>
                                        <SelectItem value="alloy">Alloy</SelectItem>
                                        <SelectItem value="echo">Echo</SelectItem>
                                        <SelectItem value="fable">Fable</SelectItem>
                                        <SelectItem value="onyx">Onyx</SelectItem>
                                        <SelectItem value="shimmer">Shimmer</SelectItem>
                                    </SelectContent>
                                </Select>
                            </div>
                            <div className="space-y-4">
                                <Label htmlFor="speed">Speech Speed</Label>
                                <Select>
                                    <SelectTrigger>
                                        <SelectValue placeholder="Select speed" />
                                    </SelectTrigger>
                                    <SelectContent>
                                        <SelectItem value="0.5">0.5x</SelectItem>
                                        <SelectItem value="0.75">0.75x</SelectItem>
                                        <SelectItem value="1">1x (Normal)</SelectItem>
                                        <SelectItem value="1.25">1.25x</SelectItem>
                                        <SelectItem value="1.5">1.5x</SelectItem>
                                        <SelectItem value="2">2x</SelectItem>
                                    </SelectContent>
                                </Select>
                            </div>
                            <div className="flex items-center justify-between">
                                <div className="space-y-0.5">
                                    <Label>Auto-play Audio</Label>
                                    <p className="text-sm text-muted-foreground">
                                        Automatically play generated audio
                                    </p>
                                </div>
                                <Switch />
                            </div>
                        </CardContent>
                    </Card>

                    <Card>
                        <CardHeader>
                            <CardTitle>App Preferences</CardTitle>
                            <CardDescription>
                                Customize your app experience and behavior.
                            </CardDescription>
                        </CardHeader>
                        <CardContent className="space-y-4">
                            <div className="flex items-center justify-between">
                                <div className="space-y-0.5">
                                    <Label>Dark Mode</Label>
                                    <p className="text-sm text-muted-foreground">
                                        Toggle between light and dark themes
                                    </p>
                                </div>
                                <Switch />
                            </div>
                            <div className="space-y-4">
                                <Label htmlFor="language">Language</Label>
                                <Select>
                                    <SelectTrigger>
                                        <SelectValue placeholder="Select language" />
                                    </SelectTrigger>
                                    <SelectContent>
                                        <SelectItem value="en">English</SelectItem>
                                        <SelectItem value="es">Spanish</SelectItem>
                                        <SelectItem value="fr">French</SelectItem>
                                        <SelectItem value="de">German</SelectItem>
                                        <SelectItem value="it">Italian</SelectItem>
                                    </SelectContent>
                                </Select>
                            </div>
                        </CardContent>
                    </Card>

                    <div className="flex justify-end">
                        <Button size="lg">Save Changes</Button>
                    </div>
                </TabsContent>

                {/* Credits Tab */}
                <TabsContent value="credits" className="space-y-4">
                    <div className="grid gap-4 md:grid-cols-3">
                        <Card>
                            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                                <CardTitle className="text-sm font-medium">Current Credits</CardTitle>
                                <Coins className="size-4 text-yellow-500" />
                            </CardHeader>
                            <CardContent>
                                <div className="text-2xl font-bold">
                                    {loading ? '...' : creditStats?.currentCredits || 0}
                                </div>
                                <p className="text-xs text-muted-foreground">
                                    Available for use
                                </p>
                            </CardContent>
                        </Card>

                        <Card>
                            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                                <CardTitle className="text-sm font-medium">Total Used</CardTitle>
                                <TrendingUp className="size-4 text-red-500" />
                            </CardHeader>
                            <CardContent>
                                <div className="text-2xl font-bold">
                                    {loading ? '...' : creditStats?.totalUsed || 0}
                                </div>
                                <p className="text-xs text-muted-foreground">
                                    Credits consumed
                                </p>
                            </CardContent>
                        </Card>

                        <Card>
                            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                                <CardTitle className="text-sm font-medium">Total Purchased</CardTitle>
                                <CreditCard className="size-4 text-green-500" />
                            </CardHeader>
                            <CardContent>
                                <div className="text-2xl font-bold">
                                    {loading ? '...' : creditStats?.totalPurchased || 0}
                                </div>
                                <p className="text-xs text-muted-foreground">
                                    Credits bought
                                </p>
                            </CardContent>
                        </Card>
                    </div>

                    <Card>
                        <CardHeader>
                            <CardTitle>Recent Activity</CardTitle>
                            <CardDescription>
                                Your latest credit transactions
                            </CardDescription>
                        </CardHeader>
                        <CardContent>
                            <div className="space-y-4">
                                {recentTransactions.length === 0 ? (
                                    <p className="text-center text-muted-foreground py-8">
                                        No recent transactions
                                    </p>
                                ) : (
                                    recentTransactions.map((transaction) => (
                                        <div key={transaction.id} className="flex items-center justify-between p-3 border rounded-lg">
                                            <div className="flex items-center gap-3">
                                                <span className="text-xl">{getTransactionIcon(transaction.type)}</span>
                                                <div>
                                                    <p className="font-medium text-sm">{transaction.description}</p>
                                                    <p className="text-xs text-muted-foreground">
                                                        {new Date(transaction.createdAt).toLocaleDateString()}
                                                    </p>
                                                </div>
                                            </div>
                                            <div className="text-right">
                                                <p className={`font-bold text-sm ${transaction.amount > 0 ? 'text-green-600' : 'text-red-600'}`}>
                                                    {transaction.amount > 0 ? '+' : ''}{transaction.amount}
                                                </p>
                                            </div>
                                        </div>
                                    ))
                                )}
                            </div>
                            <div className="flex justify-between items-center mt-4 pt-4 border-t">
                                <Button variant="outline" onClick={() => window.location.href = '/credits'}>
                                    View All Transactions
                                </Button>
                                <PurchaseButton plan="professional">
                                    <Plus className="size-4 mr-2" />
                                    Buy Credits
                                </PurchaseButton>
                            </div>
                        </CardContent>
                    </Card>
                </TabsContent>

                {/* Billing Tab */}
                <TabsContent value="billing" className="space-y-6">
                    <Card>
                        <CardHeader>
                            <CardTitle>Credit Packages</CardTitle>
                            <CardDescription>
                                Choose a credit package that fits your needs
                            </CardDescription>
                        </CardHeader>
                        <CardContent>
                            <div className="grid gap-4 md:grid-cols-3">
                                <Card className="border-2">
                                    <CardHeader className="text-center">
                                        <CardTitle className="text-lg">Starter</CardTitle>
                                        <div className="text-3xl font-bold">$9.99</div>
                                        <p className="text-sm text-muted-foreground">100 Credits</p>
                                    </CardHeader>
                                    <CardContent className="space-y-4">
                                        <ul className="space-y-2 text-sm">
                                            <li>✓ 100 Text-to-Speech conversions</li>
                                            <li>✓ 100 Speech-to-Text transcriptions</li>
                                            <li>✓ 100 Book uploads</li>
                                            <li>✓ No expiration</li>
                                        </ul>
                                        <PurchaseButton plan="starter" className="w-full">
                                            Purchase
                                        </PurchaseButton>
                                    </CardContent>
                                </Card>

                                <Card className="border-2 border-primary">
                                    <CardHeader className="text-center">
                                        <Badge className="mb-2">Most Popular</Badge>
                                        <CardTitle className="text-lg">Professional</CardTitle>
                                        <div className="text-3xl font-bold">$39.99</div>
                                        <p className="text-sm text-muted-foreground">500 Credits</p>
                                    </CardHeader>
                                    <CardContent className="space-y-4">
                                        <ul className="space-y-2 text-sm">
                                            <li>✓ 500 Text-to-Speech conversions</li>
                                            <li>✓ 500 Speech-to-Text transcriptions</li>
                                            <li>✓ 500 Book uploads</li>
                                            <li>✓ No expiration</li>
                                            <li>✓ Priority support</li>
                                        </ul>
                                        <PurchaseButton plan="professional" className="w-full">
                                            Purchase
                                        </PurchaseButton>
                                    </CardContent>
                                </Card>

                                <Card className="border-2">
                                    <CardHeader className="text-center">
                                        <CardTitle className="text-lg">Enterprise</CardTitle>
                                        <div className="text-3xl font-bold">$99.99</div>
                                        <p className="text-sm text-muted-foreground">1000 Credits</p>
                                    </CardHeader>
                                    <CardContent className="space-y-4">
                                        <ul className="space-y-2 text-sm">
                                            <li>✓ 1000 Text-to-Speech conversions</li>
                                            <li>✓ 1000 Speech-to-Text transcriptions</li>
                                            <li>✓ 1000 Book uploads</li>
                                            <li>✓ No expiration</li>
                                            <li>✓ Priority support</li>
                                            <li>✓ Advanced analytics</li>
                                        </ul>
                                        <PurchaseButton plan="enterprise" className="w-full">
                                            Purchase
                                        </PurchaseButton>
                                    </CardContent>
                                </Card>
                            </div>
                        </CardContent>
                    </Card>

                    <Card>
                        <CardHeader>
                            <CardTitle>Payment Method</CardTitle>
                            <CardDescription>
                                Manage your payment information
                            </CardDescription>
                        </CardHeader>
                        <CardContent className="space-y-4">
                            <div className="flex items-center justify-between p-4 border rounded-lg">
                                <div className="flex items-center gap-3">
                                    <CreditCard className="size-5" />
                                    <div>
                                        <p className="font-medium">•••• •••• •••• 4242</p>
                                        <p className="text-sm text-muted-foreground">Expires 12/25</p>
                                    </div>
                                </div>
                                <Button variant="outline" size="sm">Update</Button>
                            </div>
                            <Button variant="outline">
                                <Plus className="size-4 mr-2" />
                                Add Payment Method
                            </Button>
                        </CardContent>
                    </Card>
                </TabsContent>

                {/* Notifications Tab */}
                <TabsContent value="notifications" className="space-y-6">
                    <Card>
                        <CardHeader>
                            <CardTitle>Email Notifications</CardTitle>
                            <CardDescription>
                                Choose what email notifications you'd like to receive
                            </CardDescription>
                        </CardHeader>
                        <CardContent className="space-y-4">
                            <div className="flex items-center justify-between">
                                <div className="space-y-0.5">
                                    <Label>Credit Usage Alerts</Label>
                                    <p className="text-sm text-muted-foreground">
                                        Get notified when your credits are running low
                                    </p>
                                </div>
                                <Switch defaultChecked />
                            </div>
                            <div className="flex items-center justify-between">
                                <div className="space-y-0.5">
                                    <Label>Processing Complete</Label>
                                    <p className="text-sm text-muted-foreground">
                                        Get notified when text-to-speech or transcription is complete
                                    </p>
                                </div>
                                <Switch defaultChecked />
                            </div>
                            <div className="flex items-center justify-between">
                                <div className="space-y-0.5">
                                    <Label>Weekly Usage Summary</Label>
                                    <p className="text-sm text-muted-foreground">
                                        Receive a weekly summary of your credit usage
                                    </p>
                                </div>
                                <Switch />
                            </div>
                            <div className="flex items-center justify-between">
                                <div className="space-y-0.5">
                                    <Label>Product Updates</Label>
                                    <p className="text-sm text-muted-foreground">
                                        Get notified about new features and improvements
                                    </p>
                                </div>
                                <Switch />
                            </div>
                        </CardContent>
                    </Card>

                    <Card>
                        <CardHeader>
                            <CardTitle>Push Notifications</CardTitle>
                            <CardDescription>
                                Manage browser push notifications
                            </CardDescription>
                        </CardHeader>
                        <CardContent className="space-y-4">
                            <div className="flex items-center justify-between">
                                <div className="space-y-0.5">
                                    <Label>Enable Push Notifications</Label>
                                    <p className="text-sm text-muted-foreground">
                                        Receive real-time notifications in your browser
                                    </p>
                                </div>
                                <Switch />
                            </div>
                            <div className="flex items-center justify-between">
                                <div className="space-y-0.5">
                                    <Label>Task Completion</Label>
                                    <p className="text-sm text-muted-foreground">
                                        Get notified when your tasks are completed
                                    </p>
                                </div>
                                <Switch />
                            </div>
                        </CardContent>
                    </Card>

                    <div className="flex justify-end">
                        <Button size="lg">Save Notification Settings</Button>
                    </div>
                </TabsContent>
            </Tabs>
        </div>
    )
}