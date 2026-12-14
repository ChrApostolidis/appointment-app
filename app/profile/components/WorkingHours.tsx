"use client";

import { Pencil } from "lucide-react";
import { Button, Panel, PanelHeader } from "@/app/components/ui/ui";
import { Modal } from "@/app/components/ui/Modal";
import Hours from "./Hours";
import EditHours from "./EditHours";
import { useState } from "react";
import { StoredWeeklyHours } from "@/drizzle/schema";
import { workingHoursData, type WorkingHours } from "../data/hoursData";

type WorkingHoursProps = {
  data: StoredWeeklyHours | null;
};

export default function WorkingHours({ data }: WorkingHoursProps) {
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [workingHours, setWorkingHours] = useState<WorkingHours>(() =>
    structuredClone(data ?? workingHoursData)
  );
  const [tempHours, setTempHours] = useState<WorkingHours>(() =>
    structuredClone(data ?? workingHoursData)
  );

  const [hasHours, setHasHours] = useState(data !== null);

  const handleOpenModal = () => {
    setTempHours(structuredClone(workingHours));
    setIsModalOpen(true);
  };

  return (
    <Panel>
      <PanelHeader
        title="Working hours"
        info="Clients can only book times inside these hours. Booked slots, closed dates and days you switch off are never offered."
        action={
          <Button size="xs" icon={Pencil} onClick={handleOpenModal}>
            Edit hours
          </Button>
        }
      />
      <Modal
        open={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        title="Edit working hours"
        description="Switch a day on or off and choose its opening and closing time."
      >
        <EditHours
          setWorkingHours={(v) => {
            setWorkingHours(v);
            setHasHours(true);
          }}
          tempHours={tempHours}
          setIsModalOpen={setIsModalOpen}
          setTempHours={setTempHours}
        />
      </Modal>
      <Hours data={hasHours ? workingHours : null} />
    </Panel>
  );
}
