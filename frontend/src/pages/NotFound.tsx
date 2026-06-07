export default function NotFound() {
  return (
    <div className="h-[60vh] grid place-items-center">
      <div className="text-center space-y-2">
        <div className="text-6xl font-extrabold">404</div>
        <p className="text-foreground-500">This page does not exist.</p>
      </div>
    </div>
  );
}