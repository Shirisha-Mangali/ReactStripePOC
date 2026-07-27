import type { Subject } from "../../types/subject.types";

interface SubjectCardProps {
  subject: Subject;
}

const SubjectCard = ({ subject }: SubjectCardProps) => {
  return (
    <div className="border rounded-lg overflow-hidden shadow">
      <img
        src={subject.imageUrl}
        alt={subject.name}
        className="h-40 w-full object-cover"
      />

      <div className="p-4">
        <h2 className="font-bold text-lg">
          {subject.name}
        </h2>

        <p>{subject.description}</p>
      </div>
    </div>
  );
};

export default SubjectCard;