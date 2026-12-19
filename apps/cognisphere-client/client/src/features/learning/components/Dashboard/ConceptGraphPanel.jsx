import React, { useMemo, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { ArrowRight, Link2, Workflow } from "lucide-react";
import { GlassCard } from "../ui/GlassCard";

const fallbackGraph = {
  label: "DBMS",
  prerequisitePath: ["DBMS", "SQL", "Normalization", "Transactions"],
  revisionCue: "Review SQL before returning to normalization.",
  nodes: [
    { id: "DBMS", label: "DBMS" },
    { id: "SQL", label: "SQL" },
    { id: "Normalization", label: "Normalization" },
    { id: "Transactions", label: "Transactions" }
  ],
  edges: [
    { source: "DBMS", target: "SQL" },
    { source: "DBMS", target: "Normalization" },
    { source: "SQL", target: "Transactions" }
  ]
};

const graphDescriptions = {
  DBMS: "Foundational database concepts that support SQL, normalization, and transaction reasoning.",
  SQL: "Query syntax and retrieval logic used to inspect and transform structured data.",
  Normalization: "Rules for removing redundancy and dependency anomalies from relational design.",
  Transactions: "Atomicity, isolation, consistency, and durability under state changes.",
  Indexing: "Search acceleration that improves lookup speed in larger datasets.",
  "ER Modeling": "Conceptual modeling of entities, attributes, and relationships."
};

const buildLayout = (graph) => {
  const nodes = graph.nodes || [];
  const path = graph.prerequisitePath || nodes.map((node) => node.label);
  const ordered = [...path, ...nodes.map((node) => node.label).filter((label) => !path.includes(label))];
  const positions = {};
  const mainCount = Math.max(path.length - 1, 1);
  path.forEach((label, index) => {
    positions[label] = {
      x: 12 + (index * 76) / mainCount,
      y: 42 + (index % 2) * 4
    };
  });
  const extras = ordered.filter((label) => !path.includes(label));
  extras.forEach((label, index) => {
    positions[label] = {
      x: 20 + ((index * 24) % 60),
      y: 74 + Math.floor(index / 3) * 12
    };
  });
  return positions;
};

const ConceptGraphPanel = ({ conceptGraph, topic }) => {
  const graph = conceptGraph || fallbackGraph;
  const [selectedNode, setSelectedNode] = useState(graph.prerequisitePath?.[0] || graph.nodes?.[0]?.label || topic);

  const layout = useMemo(() => buildLayout(graph), [graph]);
  const selectedDetails = useMemo(() => {
    const node = graph.nodes?.find((entry) => entry.label === selectedNode) || { label: selectedNode };
    const parents = (graph.edges || []).filter((edge) => edge.target === selectedNode).map((edge) => edge.source);
    const children = (graph.edges || []).filter((edge) => edge.source === selectedNode).map((edge) => edge.target);
    return {
      node,
      parents,
      children,
      description: graphDescriptions[selectedNode] || graph.revisionCue || "This node participates in the current prerequisite path."
    };
  }, [graph, selectedNode]);

  const mainEdges = (graph.edges || []).filter((edge) => layout[edge.source] && layout[edge.target]);

  return (
    <GlassCard className="overflow-hidden">
      <div className="mb-4 flex items-center justify-between gap-3">
        <div>
          <p className="text-sm text-neuro-cyan">Concept dependency graph</p>
          <h3 className="mt-1 text-xl font-bold text-white">{graph.label || topic}</h3>
        </div>
        <span className="rounded-full border border-white/10 bg-white/[0.06] px-3 py-1 text-xs text-slate-300">
          <Workflow className="mr-2 inline h-3.5 w-3.5" /> Prerequisite routing
        </span>
      </div>
      <div className="relative rounded-2xl border border-white/10 bg-black/20 p-4">
        <svg className="absolute inset-0 h-full w-full" viewBox="0 0 100 100" preserveAspectRatio="none">
          {mainEdges.map((edge) => {
            const from = layout[edge.source];
            const to = layout[edge.target];
            const pathHighlighted = edge.source === selectedNode || edge.target === selectedNode;
            return (
              <line
                key={`${edge.source}-${edge.target}`}
                x1={from.x}
                y1={from.y}
                x2={to.x}
                y2={to.y}
                stroke={pathHighlighted ? "#06B6D4" : "rgba(148,163,184,0.35)"}
                strokeWidth={pathHighlighted ? 0.9 : 0.45}
                strokeDasharray={pathHighlighted ? "0" : "1.4 1.2"}
              />
            );
          })}
        </svg>

        {graph.nodes?.map((node, index) => {
          const position = layout[node.label] || { x: 50, y: 50 };
          const isActive = selectedNode === node.label;
          return (
            <motion.button
              key={node.id || node.label || index}
              type="button"
              whileHover={{ scale: 1.04 }}
              whileTap={{ scale: 0.98 }}
              onClick={() => setSelectedNode(node.label)}
              className={`absolute -translate-x-1/2 -translate-y-1/2 rounded-full border px-3 py-2 text-xs font-semibold transition ${isActive ? "border-neuro-cyan bg-neuro-cyan/15 text-white shadow-cyan" : "border-white/10 bg-[#0b1120] text-slate-300 hover:border-neuro-cyan/40"}`}
              style={{ left: `${position.x}%`, top: `${position.y}%` }}
            >
              <span className="flex items-center gap-2">
                <span className={`h-2.5 w-2.5 rounded-full ${isActive ? "bg-neuro-cyan" : "bg-slate-500"}`} />
                {node.label}
              </span>
            </motion.button>
          );
        })}
      </div>

      <div className="mt-4 grid gap-3 md:grid-cols-[1fr_1fr]">
        <div className="rounded-xl border border-white/10 bg-black/20 p-4">
          <p className="text-xs uppercase tracking-[0.2em] text-slate-500">Selected concept</p>
          <h4 className="mt-2 text-lg font-bold text-white">{selectedNode}</h4>
          <p className="mt-2 text-sm leading-6 text-slate-300">{selectedDetails.description}</p>
        </div>
        <div className="rounded-xl border border-white/10 bg-black/20 p-4">
          <p className="mb-3 flex items-center gap-2 text-sm font-semibold text-white">
            <Link2 className="h-4 w-4 text-neuro-violet" /> Related path
          </p>
          <div className="flex flex-wrap gap-2">
            {[...(selectedDetails.parents || []), selectedNode, ...(selectedDetails.children || [])].map((item, index) => (
              <span key={`${item}-${index}`} className={`inline-flex items-center gap-2 rounded-full border px-3 py-1 text-xs ${item === selectedNode ? "border-neuro-cyan/30 bg-neuro-cyan/10 text-neuro-cyan" : "border-white/10 bg-white/[0.05] text-slate-300"}`}>
                {index > 0 && item !== selectedNode ? <ArrowRight className="h-3 w-3" /> : null}
                {item}
              </span>
            ))}
          </div>
        </div>
      </div>
      <AnimatePresence mode="wait">
        <motion.div
          key={graph.revisionCue}
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -8 }}
          className="mt-4 rounded-xl border border-white/10 bg-gradient-to-r from-neuro-cyan/10 to-neuro-violet/10 p-4 text-sm text-slate-300"
        >
          {graph.revisionCue || "The system traces prerequisites before recommending the next quiz path."}
        </motion.div>
      </AnimatePresence>
      <p className="mt-3 text-xs uppercase tracking-[0.24em] text-slate-500">Click a node to inspect its prerequisite role and dependent concepts.</p>
    </GlassCard>
  );
};

export default ConceptGraphPanel;