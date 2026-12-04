import React, { useState } from 'react';
import { ArrowRight, X } from 'lucide-react';
import { blogPostsData } from '../data/mockData';
import { BlogPost } from '../types';
import { Reveal } from './MotionPrimitives';

interface BlogSectionProps {
  posts?: BlogPost[];
}

export const BlogSection: React.FC<BlogSectionProps> = ({ posts }) => {
  const [selectedPost, setSelectedPost] = useState<BlogPost | null>(null);
  const activePosts = posts && posts.length > 0 ? posts : blogPostsData;

  return (
    <section id="insights" className="py-20 lg:py-28 bg-white border-b border-slate-200/80">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <Reveal>
          <div className="max-w-2xl space-y-3 mb-12">
            <p className="text-xs font-semibold tracking-wider text-slate-500">
              Executive Insights
            </p>
            <h2 className="text-3xl sm:text-4xl font-bold text-slate-950 tracking-tight">
              Field notes on infrastructure economics and workflow automation
            </h2>
          </div>
        </Reveal>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {activePosts.map((post, idx) => (
            <Reveal key={post.id} delayMs={Math.min(idx * 65, 220)}>
              <article
                className="group card-dynamic h-full bg-[#FAFBFD] border border-slate-200 rounded-xl overflow-hidden flex flex-col justify-between hover:border-slate-300"
              >
                <div>
                  <div className="relative h-48 bg-slate-200 overflow-hidden">
                    <img
                      src={post.image}
                      alt={post.title}
                      referrerPolicy="no-referrer"
                      className="w-full h-full object-cover object-center group-hover:scale-[1.03] transition-transform duration-300"
                    />
                  </div>

                  <div className="p-6 space-y-3">
                    <div className="flex items-center gap-2 text-xs text-slate-500">
                      <span className="brand-text font-medium">{post.category}</span>
                      <span aria-hidden="true">·</span>
                      <span>{post.date}</span>
                      <span aria-hidden="true">·</span>
                      <span>{post.readTime}</span>
                    </div>

                    <h3 className="text-lg font-bold text-slate-950 leading-snug">
                      {post.title}
                    </h3>

                    <p className="text-sm text-slate-600 leading-relaxed line-clamp-3">
                      {post.summary}
                    </p>
                  </div>
                </div>

                <div className="px-6 py-4 border-t border-slate-200/80 flex items-center justify-between text-xs">
                  <span className="text-slate-600 font-medium">{post.author}</span>
                  <button
                    type="button"
                    onClick={() => setSelectedPost(post)}
                    className="btn-dynamic inline-flex items-center gap-1.5 font-semibold brand-text hover:underline underline-offset-4 cursor-pointer"
                  >
                    <span>Read Briefing</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </button>
                </div>
              </article>
            </Reveal>
          ))}
        </div>
      </div>

      {selectedPost && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/60 backdrop-blur-xs">
          <div className="animate-workshop-scale w-full max-w-2xl bg-white rounded-2xl border border-slate-200 shadow-2xl overflow-hidden max-h-[90vh] flex flex-col">
            <div className="px-6 py-4 border-b border-slate-200 flex items-center justify-between">
              <div className="text-xs text-slate-500">
                {selectedPost.category} · {selectedPost.date} · {selectedPost.readTime}
              </div>
              <button
                type="button"
                onClick={() => setSelectedPost(null)}
                aria-label="Close briefing"
                className="p-1.5 rounded-lg text-slate-500 hover:text-slate-900 hover:bg-slate-100 cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <div className="p-6 overflow-y-auto space-y-5">
              <img
                src={selectedPost.image}
                alt={selectedPost.title}
                referrerPolicy="no-referrer"
                className="w-full h-60 object-cover rounded-xl"
              />
              <h3 className="text-2xl font-bold text-slate-950 leading-tight">{selectedPost.title}</h3>
              <p className="text-xs text-slate-500">By {selectedPost.author}</p>
              <div className="space-y-4 text-sm text-slate-700 leading-relaxed">
                <p>{selectedPost.summary}</p>
                <p>
                  Across enterprise IT and corporate finance engagements, margin erosion rarely stems from a single architectural mistake. Instead, fragmented tooling, unmonitored cloud environments, and manual reconciliation loops silently consume engineering capacity.
                </p>
                <p>
                  By establishing clear unit-economics telemetry alongside deterministic automation pipelines, executive teams reclaim operational leverage while retaining full audit compliance across regions.
                </p>
              </div>
            </div>
          </div>
        </div>
      )}
    </section>
  );
};
