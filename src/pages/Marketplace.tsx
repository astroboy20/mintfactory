import { useState } from "react";
import { Navbar } from "@/components/Navbar";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { MintScore } from "@/components/MintScore";
import {
  Search,
  Filter,
  Star,
  Users,
  Clock,
  Gift,
  ChevronRight,
  Sparkles,
} from "lucide-react";

const products = [
  {
    id: "1",
    name: "TaskFlow AI",
    description: "AI-powered project management that learns your workflow and automates repetitive tasks.",
    category: "Productivity",
    mintScore: 78,
    testersNeeded: 15,
    testersJoined: 8,
    reward: "$25 credit",
    timeCommitment: "30 min",
    tags: ["SaaS", "AI", "Productivity"],
  },
  {
    id: "2",
    name: "GreenCart",
    description: "Sustainable shopping assistant that calculates carbon footprint for every purchase.",
    category: "E-commerce",
    mintScore: 72,
    testersNeeded: 20,
    testersJoined: 14,
    reward: "Early access",
    timeCommitment: "20 min",
    tags: ["Consumer", "Sustainability"],
  },
  {
    id: "3",
    name: "MediConnect",
    description: "Telehealth platform connecting patients with specialists in under 5 minutes.",
    category: "Healthcare",
    mintScore: 85,
    testersNeeded: 25,
    testersJoined: 22,
    reward: "$50 credit",
    timeCommitment: "45 min",
    tags: ["Healthcare", "B2C"],
  },
  {
    id: "4",
    name: "CodeBuddy",
    description: "Pair programming tool that matches junior developers with senior mentors.",
    category: "Developer Tools",
    mintScore: 70,
    testersNeeded: 12,
    testersJoined: 5,
    reward: "Premium access",
    timeCommitment: "1 hr",
    tags: ["Developer", "Education"],
  },
];

const categories = ["All", "Productivity", "E-commerce", "Healthcare", "Developer Tools", "Consumer"];

export default function Marketplace() {
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedCategory, setSelectedCategory] = useState("All");

  const filteredProducts = products.filter((product) => {
    const matchesSearch = product.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      product.description.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesCategory = selectedCategory === "All" || product.category === selectedCategory;
    return matchesSearch && matchesCategory;
  });

  return (
    <div className="min-h-screen bg-background">
      <Navbar />

      <main className="pt-20 pb-12">
        <div className="container mx-auto px-4">
          {/* Header */}
          <div className="mb-8">
            <Badge variant="tester" className="mb-2">MintCommunity</Badge>
            <h1 className="text-3xl font-display font-bold mb-2">Marketplace</h1>
            <p className="text-muted-foreground">
              Discover and test innovative products. Earn rewards for your valuable feedback.
            </p>
          </div>

          {/* Search and Filters */}
          <div className="flex flex-col md:flex-row gap-4 mb-8">
            <div className="relative flex-1">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
              <Input
                placeholder="Search products..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="pl-10 bg-muted/50 border-border"
              />
            </div>
            <div className="flex gap-2 overflow-x-auto pb-2 md:pb-0">
              {categories.map((category) => (
                <Button
                  key={category}
                  variant={selectedCategory === category ? "default" : "outline"}
                  size="sm"
                  onClick={() => setSelectedCategory(category)}
                  className="whitespace-nowrap"
                >
                  {category}
                </Button>
              ))}
            </div>
          </div>

          {/* Products Grid */}
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
            {filteredProducts.map((product) => (
              <Card
                key={product.id}
                variant="tester"
                className="group cursor-pointer hover:-translate-y-1 transition-all duration-300"
              >
                <CardContent className="p-6">
                  {/* Header */}
                  <div className="flex items-start justify-between mb-4">
                    <div className="flex-1">
                      <div className="flex items-center gap-2 mb-1">
                        <h3 className="font-display font-semibold text-lg">{product.name}</h3>
                        {product.mintScore >= 80 && (
                          <Sparkles className="w-4 h-4 text-investor" />
                        )}
                      </div>
                      <Badge variant="secondary" className="text-xs">
                        {product.category}
                      </Badge>
                    </div>
                    <MintScore score={product.mintScore} size="sm" showLabel={false} />
                  </div>

                  {/* Description */}
                  <p className="text-sm text-muted-foreground mb-4 line-clamp-2">
                    {product.description}
                  </p>

                  {/* Tags */}
                  <div className="flex flex-wrap gap-1 mb-4">
                    {product.tags.map((tag) => (
                      <span
                        key={tag}
                        className="px-2 py-0.5 bg-muted rounded text-xs text-muted-foreground"
                      >
                        {tag}
                      </span>
                    ))}
                  </div>

                  {/* Stats */}
                  <div className="grid grid-cols-3 gap-3 mb-4 py-3 border-y border-border">
                    <div className="text-center">
                      <div className="flex items-center justify-center gap-1 text-tester mb-1">
                        <Users className="w-3 h-3" />
                        <span className="text-sm font-medium">
                          {product.testersJoined}/{product.testersNeeded}
                        </span>
                      </div>
                      <span className="text-xs text-muted-foreground">Testers</span>
                    </div>
                    <div className="text-center">
                      <div className="flex items-center justify-center gap-1 text-primary mb-1">
                        <Clock className="w-3 h-3" />
                        <span className="text-sm font-medium">{product.timeCommitment}</span>
                      </div>
                      <span className="text-xs text-muted-foreground">Time</span>
                    </div>
                    <div className="text-center">
                      <div className="flex items-center justify-center gap-1 text-investor mb-1">
                        <Gift className="w-3 h-3" />
                        <span className="text-sm font-medium truncate">{product.reward}</span>
                      </div>
                      <span className="text-xs text-muted-foreground">Reward</span>
                    </div>
                  </div>

                  {/* CTA */}
                  <Button variant="tester" className="w-full group/btn">
                    Apply to Test
                    <ChevronRight className="w-4 h-4 ml-1 group-hover/btn:translate-x-1 transition-transform" />
                  </Button>
                </CardContent>
              </Card>
            ))}
          </div>

          {filteredProducts.length === 0 && (
            <div className="text-center py-12">
              <p className="text-muted-foreground">No products found matching your criteria.</p>
            </div>
          )}
        </div>
      </main>
    </div>
  );
}
