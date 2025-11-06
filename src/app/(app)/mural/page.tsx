import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { mockCommunityPosts } from "@/lib/placeholder-data";
import { MessageSquare, User } from "lucide-react";

export default function MuralPage() {
  return (
    <div className="p-4 md:p-6">
      <header className="mb-6">
        <h1 className="text-3xl font-bold tracking-tight">Mural da Comunidade</h1>
        <p className="text-muted-foreground">
          Fique por dentro das últimas novidades e avisos.
        </p>
      </header>

      <div className="space-y-6">
        {mockCommunityPosts.map((post) => (
          <Card key={post.id} className="shadow-sm">
            <CardHeader className="flex flex-row items-center gap-4 space-y-0 p-4">
              <Avatar className="h-12 w-12">
                <AvatarImage src={post.avatarUrl} data-ai-hint="person portrait" />
                <AvatarFallback><User /></AvatarFallback>
              </Avatar>
              <div className="grid gap-1">
                <p className="font-semibold text-lg">{post.author}</p>
                <p className="text-sm text-muted-foreground">{post.date}</p>
              </div>
            </CardHeader>
            <CardContent className="p-4 pt-0">
              <p className="leading-relaxed">{post.content}</p>
              <div className="mt-4 flex items-center gap-2 text-primary">
                <MessageSquare size={16} />
                <span className="text-sm font-medium">Comentar</span>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  );
}
