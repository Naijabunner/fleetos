import Image from "next/image";
import authImage from "../../../../public/fleet.webp";

export function AuthShowcase() {
  return (
    <div className="relative hidden bg-background md:block">
      <Image src={authImage} unoptimized alt="Auth Showcase" fill className="object-cover opacity-75" />
    </div>
  );
}
