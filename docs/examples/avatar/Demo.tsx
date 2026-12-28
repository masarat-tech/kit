import { Avatar, AvatarFallback, AvatarImage, EntityAvatar } from '@/components';

export default function Demo() {
  return (
    <div className="flex flex-col items-center gap-6">
      <div className="flex items-center gap-4">
        <Avatar className="size-12">
          <AvatarImage src="/kit/demo/avatar.svg" alt="Lina Farouk" />
          <AvatarFallback>LF</AvatarFallback>
        </Avatar>
        <Avatar className="size-12">
          <AvatarImage src="/kit/demo/missing.png" alt="Omar Khalil" />
          <AvatarFallback>OK</AvatarFallback>
        </Avatar>
      </div>
      <div className="flex items-center gap-6">
        <EntityAvatar name="Acme Logistics" size="sm" />
        <EntityAvatar name="Nile Trading" />
        <EntityAvatar name="Lina Farouk" logo="/kit/demo/avatar.svg" size="lg" />
      </div>
    </div>
  );
}
