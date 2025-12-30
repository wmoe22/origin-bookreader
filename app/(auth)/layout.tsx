export default function AuthLayout({
    children,
}: {
    children: React.ReactNode;
}) {
    // Auth pages don't need the sidebar, so we just return children directly
    // This prevents the SidebarProvider from adding extra spacing
    return (
        <div className="w-full h-full">
            {children}
        </div>
    );
}
