import { useState } from 'react';
import { Bookmark, PackageCheck, Pencil, Trash2, X } from 'lucide-react';
import type { OrderRecord, SavedProject } from '../types/print';
import { getProductById } from '../data/catalog';
import { formatINR } from '../utils/pricing';
import { DesignCanvas } from './DesignCanvas';

interface ProjectsModalProps {
  open: boolean;
  projects: SavedProject[];
  orders: OrderRecord[];
  onClose: () => void;
  onResumeProject: (project: SavedProject) => void;
  onDeleteProject: (projectId: string) => void;
}

export function ProjectsModal({
  open,
  projects,
  orders,
  onClose,
  onResumeProject,
  onDeleteProject,
}: ProjectsModalProps) {
  const [tab, setTab] = useState<'projects' | 'orders'>('projects');

  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#14181F]/45 p-4"
      role="dialog"
      aria-modal="true"
      aria-label="My Saved Projects and Print Orders"
    >
      <div className="flex max-h-[85vh] w-full max-w-2xl flex-col overflow-hidden rounded-2xl border border-[#E2E6EC] bg-white shadow-2xl">
        <div className="flex items-center justify-between border-b border-[#E2E6EC] px-6 py-4">
          <div className="flex items-center gap-1 rounded-lg bg-[#F5F6F8] p-1">
            <button
              type="button"
              onClick={() => setTab('projects')}
              className={`inline-flex items-center gap-1.5 rounded-md px-3 py-1.5 text-xs font-semibold transition-colors ${
                tab === 'projects'
                  ? 'bg-white text-[#14181F] shadow-sm'
                  : 'text-[#525B69] hover:text-[#14181F]'
              }`}
            >
              <Bookmark className="h-3.5 w-3.5" aria-hidden="true" />
              Saved Designs ({projects.length})
            </button>
            <button
              type="button"
              onClick={() => setTab('orders')}
              className={`inline-flex items-center gap-1.5 rounded-md px-3 py-1.5 text-xs font-semibold transition-colors ${
                tab === 'orders'
                  ? 'bg-white text-[#14181F] shadow-sm'
                  : 'text-[#525B69] hover:text-[#14181F]'
              }`}
            >
              <PackageCheck className="h-3.5 w-3.5" aria-hidden="true" />
              Order History ({orders.length})
            </button>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Close projects and orders dialog"
            className="inline-flex h-9 w-9 items-center justify-center rounded-lg text-[#525B69] hover:bg-[#F5F6F8]"
          >
            <X className="h-5 w-5" aria-hidden="true" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto p-6">
          {tab === 'projects' ? (
            projects.length === 0 ? (
              <div className="py-12 text-center">
                <p className="text-sm font-semibold text-[#14181F]">
                  No saved designs yet
                </p>
                <p className="mt-1 text-xs text-[#525B69]">
                  Customize any template in the Design Studio and click “Save Project” to return to it anytime.
                </p>
              </div>
            ) : (
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                {projects.map((proj) => {
                  const product = getProductById(proj.productId);
                  return (
                    <div
                      key={proj.id}
                      className="flex flex-col justify-between rounded-xl border border-[#E2E6EC] p-4"
                    >
                      <div>
                        <DesignCanvas design={proj.design} compact />
                        <h3 className="mt-3 truncate font-display text-sm font-semibold text-[#14181F]">
                          {proj.projectName}
                        </h3>
                        <p className="mt-0.5 text-xs text-[#525B69]">
                          {product.name} · Saved {proj.updatedAt}
                        </p>
                      </div>

                      <div className="mt-4 flex items-center gap-2">
                        <button
                          type="button"
                          onClick={() => {
                            onClose();
                            onResumeProject(proj);
                          }}
                          className="inline-flex h-9 flex-1 items-center justify-center gap-1.5 rounded-lg bg-[#0061B0] px-3 text-xs font-semibold text-white hover:bg-[#004B8A]"
                        >
                          <Pencil className="h-3.5 w-3.5" aria-hidden="true" />
                          Resume in Studio
                        </button>
                        <button
                          type="button"
                          onClick={() => onDeleteProject(proj.id)}
                          aria-label={`Delete saved design ${proj.projectName}`}
                          className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-[#E2E6EC] text-[#525B69] hover:border-rose-200 hover:bg-rose-50 hover:text-rose-700"
                        >
                          <Trash2 className="h-4 w-4" aria-hidden="true" />
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>
            )
          ) : orders.length === 0 ? (
            <div className="py-12 text-center">
              <p className="text-sm font-semibold text-[#14181F]">
                No print orders placed yet
              </p>
              <p className="mt-1 text-xs text-[#525B69]">
                Your confirmed business print orders and GST receipts will appear here.
              </p>
            </div>
          ) : (
            <div className="space-y-4">
              {orders.map((ord) => (
                <div
                  key={ord.orderId}
                  className="rounded-xl border border-[#E2E6EC] bg-[#F8F9FB] p-4"
                >
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div>
                      <span className="font-mono text-xs font-bold text-[#14181F]">
                        #{ord.orderId}
                      </span>
                      <span className="ml-2 text-xs text-emerald-700 font-medium">
                        · {ord.status}
                      </span>
                    </div>
                    <span className="font-mono text-sm font-bold text-[#14181F] tabular-nums">
                      {formatINR(ord.totals.grandTotal)}
                    </span>
                  </div>
                  <p className="mt-1 text-xs text-[#525B69]">
                    Placed {ord.placedAt} · {ord.items.length}{' '}
                    {ord.items.length === 1 ? 'item' : 'items'} · Delivering to{' '}
                    {ord.shipping.city} ({ord.shipping.pinCode})
                  </p>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
