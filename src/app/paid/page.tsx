export default function PaidPage() {
  return (
    <div className="flex flex-1 flex-col items-center justify-center gap-4 bg-zinc-50 dark:bg-black">
      <h1 className="text-2xl font-semibold tracking-tight">支付完成</h1>
      <p className="max-w-sm text-center text-sm leading-6 text-zinc-500">
        正在为你解锁高清版拾光册…（同步跳转仅作体验，解锁状态以服务端确认为准）
      </p>
    </div>
  );
}
