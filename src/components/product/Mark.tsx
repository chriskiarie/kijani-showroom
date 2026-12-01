/** The RX Engine logo. The only brand mark on the product site. */
export function Mark({ size = 32 }: { size?: number }) {
  return (
    // eslint-disable-next-line @next/next/no-img-element
    <img src="/images/rx-mark.png" alt="" width={size} height={size} className="rx-mark" />
  );
}
