import { Clock, ArrowLeft, Info } from "lucide-react";
import { Button } from "./ui/button";
import { GraduationCap } from "lucide-react";
import { motion } from "motion/react";

interface PendingApprovalScreenProps {
  userEmail: string;
  userName: string;
  onBackToLogin: () => void;
}

export function PendingApprovalScreen({ userEmail, userName, onBackToLogin }: PendingApprovalScreenProps) {
  return (
    <div className="min-h-screen bg-gradient-to-br from-amber-50 via-orange-50 to-yellow-50 flex items-center justify-center px-4">
      <div className="w-full max-w-[520px]">
        {/* Logo */}
        <div className="text-center mb-8">
          <div className="w-16 h-16 bg-gradient-to-br from-blue-600 to-indigo-600 rounded-3xl flex items-center justify-center mx-auto mb-4 shadow-lg shadow-blue-500/30">
            <GraduationCap className="w-9 h-9 text-white" />
          </div>
          <h1 className="text-[28px] text-foreground tracking-tight" style={{ fontWeight: 700 }}>
            TechLearn LMS
          </h1>
        </div>

        {/* Pending Card */}
        <div className="bg-white rounded-2xl shadow-xl shadow-black/5 border border-amber-200 p-8">
          {/* Animated Clock Icon */}
          <div className="flex justify-center mb-6">
            <motion.div
              animate={{
                scale: [1, 1.1, 1],
              }}
              transition={{
                duration: 2,
                repeat: Infinity,
                ease: "easeInOut",
              }}
              className="w-20 h-20 bg-gradient-to-br from-amber-400 to-orange-500 rounded-full flex items-center justify-center shadow-lg shadow-amber-500/30"
            >
              <Clock className="w-10 h-10 text-white" />
            </motion.div>
          </div>

          {/* Title */}
          <h2 className="text-[22px] text-foreground text-center mb-2" style={{ fontWeight: 600 }}>
            Approval Pending
          </h2>
          <p className="text-muted-foreground text-[14px] text-center mb-6">
            Your account has been created successfully
          </p>

          {/* User Info */}
          <div className="bg-amber-50 rounded-xl p-4 mb-6 border border-amber-200">
            <div className="flex items-start gap-3">
              <div className="w-10 h-10 bg-gradient-to-br from-amber-500 to-orange-500 rounded-full flex items-center justify-center text-white text-[16px] flex-shrink-0" style={{ fontWeight: 600 }}>
                {userName.charAt(0).toUpperCase()}
              </div>
              <div className="flex-1 min-w-0">
                <p className="text-foreground text-[14px] truncate" style={{ fontWeight: 500 }}>
                  {userName}
                </p>
                <p className="text-muted-foreground text-[13px] truncate">{userEmail}</p>
              </div>
            </div>
          </div>

          {/* Info Box */}
          <div className="bg-blue-50 border border-blue-200 rounded-xl p-4 mb-6">
            <div className="flex items-start gap-3">
              <Info className="w-5 h-5 text-blue-600 flex-shrink-0 mt-0.5" />
              <div>
                <p className="text-foreground text-[14px] mb-2" style={{ fontWeight: 500 }}>
                  What happens next?
                </p>
                <ul className="space-y-1.5 text-[13px] text-muted-foreground">
                  <li className="flex items-start gap-2">
                    <span className="text-blue-600 mt-1">•</span>
                    <span>An administrator will review your access request</span>
                  </li>
                  <li className="flex items-start gap-2">
                    <span className="text-blue-600 mt-1">•</span>
                    <span>Once approved, you will be assigned a role (Admin, Moderator, Trainer, or Student)</span>
                  </li>
                  <li className="flex items-start gap-2">
                    <span className="text-blue-600 mt-1">•</span>
                    <span>You will then be able to sign in and access the platform</span>
                  </li>
                </ul>
              </div>
            </div>
          </div>

          {/* Message */}
          <p className="text-center text-muted-foreground text-[13px] mb-6">
            You will receive an email notification once your account has been approved. This typically takes 1-2 business days.
          </p>

          {/* Back Button */}
          <Button
            onClick={onBackToLogin}
            variant="outline"
            className="w-full h-11 rounded-xl border-2 hover:bg-secondary"
          >
            <ArrowLeft className="w-4 h-4 mr-2" />
            Back to Sign In
          </Button>
        </div>

        {/* Footer */}
        <p className="text-center text-muted-foreground text-[12px] mt-6">
          Need immediate assistance? Contact{" "}
          <a href="mailto:admin@techlearn.edu" className="text-primary hover:underline">
            admin@techlearn.edu
          </a>
        </p>
      </div>
    </div>
  );
}
