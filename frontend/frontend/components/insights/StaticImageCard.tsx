"use client";

import React, { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { motion, AnimatePresence } from "framer-motion";
import { Maximize2, X } from "lucide-react";

interface StaticImageCardProps {
  title: string;
  description?: string;
  imageUrl: string;
  delay?: number;
  timestamp?: number;
}

export function StaticImageCard({ title, description, imageUrl, delay = 0, timestamp }: StaticImageCardProps) {
  const [isOpen, setIsOpen] = useState(false);
  const finalSrc = timestamp ? `${imageUrl}?v=${timestamp}` : imageUrl;

  return (
    <>
      <motion.div
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ duration: 0.4, delay }}
        className="group cursor-zoom-in"
        onClick={() => setIsOpen(true)}
      >
        <Card className="overflow-hidden border-border/50 bg-card/30 backdrop-blur-sm transition-all hover:shadow-xl hover:border-primary/30">
          <CardHeader className="p-4 pb-2">
            <CardTitle className="text-base font-semibold group-hover:text-primary transition-colors flex items-center justify-between">
              {title}
              <Maximize2 className="h-4 w-4 opacity-0 group-hover:opacity-50 transition-opacity" />
            </CardTitle>
            {description && (
              <CardDescription className="text-xs line-clamp-1">
                {description}
              </CardDescription>
            )}
          </CardHeader>
          <CardContent className="p-0 relative aspect-video overflow-hidden bg-muted/20">
            <img 
              src={finalSrc} 
              alt={title} 
              className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-110"
              onError={(e) => {
                 (e.target as HTMLImageElement).src = 'https://placehold.co/600x400/1e293b/FFFFFF?text=ML+Plot+Coming+Soon';
              }}
            />
            <div className="absolute inset-0 bg-gradient-to-t from-background/40 to-transparent opacity-0 group-hover:opacity-100 transition-opacity flex items-end p-4">
               <span className="text-[10px] uppercase tracking-wider font-bold text-white drop-shadow-md">Click to Enlarge</span>
            </div>
          </CardContent>
        </Card>
      </motion.div>

      <AnimatePresence>
        {isOpen && (
          <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 sm:p-10">
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="absolute inset-0 bg-background/95 backdrop-blur-md"
              onClick={() => setIsOpen(false)}
            />
            <motion.div
              initial={{ opacity: 0, scale: 0.9, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.9, y: 20 }}
              className="relative z-10 w-full max-w-6xl max-h-full overflow-hidden flex flex-col bg-card border rounded-2xl shadow-2xl"
            >
              <div className="p-4 border-b flex items-center justify-between bg-muted/30">
                <div>
                   <h3 className="font-bold text-lg">{title}</h3>
                   <p className="text-xs text-muted-foreground">{description}</p>
                </div>
                <button 
                  onClick={() => setIsOpen(false)}
                  className="p-2 hover:bg-muted rounded-full transition-colors"
                >
                  <X className="h-6 w-6" />
                </button>
              </div>
              <div className="flex-1 overflow-auto bg-black/5 flex items-center justify-center p-2">
                <img 
                  src={finalSrc} 
                  alt={title} 
                  className="max-w-full max-h-[75vh] object-contain shadow-sm rounded-lg"
                  onError={(e) => {
                    (e.target as HTMLImageElement).src = 'https://placehold.co/600x400/1e293b/FFFFFF?text=ML+Plot+Coming+Soon';
                  }}
                />
              </div>
              <div className="p-4 bg-muted/10 text-xs text-center border-t text-muted-foreground">
                Verified Model Visualization Output • 2026 AcadAlert Pipeline
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </>
  );
}
