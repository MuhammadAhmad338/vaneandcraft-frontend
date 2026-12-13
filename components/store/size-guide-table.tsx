import { SIZE_GUIDE } from "@/lib/constants";

export function SizeGuideTable() {
  return (
    <div>
      <table className="w-full text-sm">
        <thead>
          <tr className="border-b text-left text-xs uppercase tracking-wide text-muted-foreground">
            <th className="py-2">EU</th>
            <th>UK</th>
            <th>US</th>
            <th>Foot length (cm)</th>
          </tr>
        </thead>
        <tbody>
          {SIZE_GUIDE.map((r) => (
            <tr key={r.eu} className="border-b last:border-0 tabular-nums">
              <td className="py-2.5 font-medium">{r.eu}</td>
              <td>{r.uk}</td>
              <td>{r.us}</td>
              <td>{r.cm}</td>
            </tr>
          ))}
        </tbody>
      </table>
      <ul className="mt-4 list-disc space-y-1 pl-5 text-xs text-muted-foreground">
        <li>Between sizes or wide feet? Go half a size up, or choose the larger size.</li>
        <li>Leather stretches slightly with wear; a snug first fit is normal.</li>
        <li>Wrong size? We offer free size exchanges within 14 days.</li>
      </ul>
    </div>
  );
}
