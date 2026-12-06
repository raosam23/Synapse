export function Alert({
  tone = "info",
  children,
}: {
  tone?: "info" | "success" | "danger" | "warning";
  children: React.ReactNode;
}) {
  const styles = {
    info: "border-[#B3D4FF] bg-[#DEEBFF] text-[#0747A6]",
    success: "border-[#ABF5D1] bg-[#E3FCEF] text-[#006644]",
    danger: "border-[#FFBDAD] bg-[#FFEBE6] text-[#BF2600]",
    warning: "border-[#FFE380] bg-[#FFFAE6] text-[#172B4D]",
  }[tone];

  return (
    <div className={`rounded-[3px] border px-3 py-2 text-sm ${styles}`}>
      {children}
    </div>
  );
}
